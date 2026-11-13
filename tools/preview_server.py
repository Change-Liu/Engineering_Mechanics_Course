"""课程网站本地预览服务（由“预览网站.cmd”在后台启动，不需要保持窗口打开）。

- 打开网页时，如果 pages/、outline.json、course.json、assets/ 或运行库有改动，先自动重新生成 dist/，
  所以改完正文后只需在浏览器里刷新页面。
- 连续 IDLE_MINUTES 分钟没有访问时自动退出，不占用电脑资源。
- 访问 /__preview__ 返回本课程文件夹路径，供启动脚本判断“预览是否已在运行”。
- 本机配置文件 site.local.json（不提交到 GitHub）中 access.protect 为 true 时，模拟“只对选课学生开放”：
  没有有效登录通行证的访问先转到账号接口（Moodle 的 local/courseid/pass.php）登录，
  通行证由账号接口签名，本服务只核对签名和有效期，不访问 Moodle，所以 Moodle 暂时停机时已登录的人照常能看。

用法：python tools/preview_server.py [端口]
"""
import base64
import hashlib
import hmac
import json
import os
import sys
import threading
import time
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import parse_qsl, quote, urlencode, urlsplit, urlunsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_course  # noqa: E402

ROOT = build_course.ROOT
DIST = build_course.OUT
IDLE_MINUTES = 60
WATCH = ["pages", "assets", "runtime", "outline.json", "course.json"]

COOKIE = "cs_pass"


def local_access():
    """读取 site.local.json 中的 access 设置；文件不存在或未开启时返回 None。"""
    path = ROOT / "site.local.json"
    try:
        access = json.loads(path.read_text(encoding="utf-8")).get("access", {})
    except (OSError, ValueError):
        return None
    if not access.get("protect"):
        return None
    course = json.loads((ROOT / "course.json").read_text(encoding="utf-8"))
    access.setdefault("course", course.get("code", ""))
    return access


def verify_pass(token, access):
    """核对通行证：与账号接口 local_courseid_sign() 相同的 HMAC-SHA256 签名、有效期和课程代码。"""
    try:
        body, mac = token.split(".")
        expected = base64.urlsafe_b64encode(hmac.new(access["secret"].encode(), body.encode(), hashlib.sha256).digest()).rstrip(b"=").decode()
        if not hmac.compare_digest(expected, mac):
            return None
        data = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
    except (ValueError, KeyError):
        return None
    if data.get("exp", 0) < time.time() or data.get("course") != access["course"]:
        return None
    return data


_lock = threading.Lock()
_state = {"stamp": None, "error": None, "last": time.time(), "checked": 0.0}


def source_stamp():
    """所有源文件中最新的修改时间和文件数；任何改动都会使它变化。"""
    newest, count = 0.0, 0
    for name in WATCH:
        p = ROOT / name
        if p.is_file():
            newest, count = max(newest, p.stat().st_mtime), count + 1
        elif p.is_dir():
            for dirpath, dirnames, filenames in os.walk(p):
                dirnames[:] = [d for d in dirnames if not d.startswith(".") and d not in ("node_modules", "__pycache__")]
                for f in filenames:
                    try:
                        newest = max(newest, os.stat(os.path.join(dirpath, f)).st_mtime)
                    except OSError:
                        pass
                    count += 1
    return newest, count


def rebuild_if_needed(force=False):
    with _lock:
        now = time.time()
        if not force and now - _state["checked"] < 1.0:
            return
        _state["checked"] = now
        stamp = source_stamp()
        if not force and stamp == _state["stamp"]:
            return
        try:
            problems, _ = build_course.build(write=True, quiet=True)
            _state["error"] = None
            print(time.strftime("%H:%M:%S"), "已重新生成网站" + (f"（{len(problems)} 项需要注意）" if problems else ""), flush=True)
        except BaseException as exc:  # 正文写错时在浏览器中显示原因，而不是让服务退出
            _state["error"] = f"{exc}\n\n{traceback.format_exc()}"
            print(time.strftime("%H:%M:%S"), "生成失败：", exc, flush=True)
        _state["stamp"] = stamp


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def guard(self):
        """仅选课可见的模拟：返回 True 表示已处理（已跳转），调用方不再继续。"""
        access = local_access()
        if not access:
            return False
        parts = urlsplit(self.path)
        query = parse_qsl(parts.query, keep_blank_values=True)
        token = dict(query).get(COOKIE)
        if token:  # 从账号接口带回的通行证：核对后存入 Cookie，再去掉地址中的参数
            data = verify_pass(token, access)
            clean = urlunsplit(("", "", parts.path, urlencode([(k, v) for k, v in query if k != COOKIE]), ""))
            self.send_response(302)
            if data:
                age = max(0, int(data["exp"] - time.time()))
                self.send_header("Set-Cookie", f"{COOKIE}={token}; Path=/; Max-Age={age}; HttpOnly; SameSite=Lax")
            self.send_header("Location", clean or "/")
            self.end_headers()
            return True
        cookie = SimpleCookie(self.headers.get("Cookie", ""))
        if COOKIE in cookie and verify_pass(cookie[COOKIE].value, access):
            return False
        here = f"http://{self.headers.get('Host', '127.0.0.1')}{self.path}"
        target = f"{access['passUrl']}?course={quote(access['course'])}&return={quote(here, safe='')}"
        self.send_response(302)
        self.send_header("Location", target)
        self.end_headers()
        return True

    def do_GET(self):
        _state["last"] = time.time()
        path = self.path.split("?", 1)[0]
        if path != "/__preview__" and self.guard():
            return
        if path == "/__preview__":
            body = json.dumps({"root": str(ROOT)}, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path == "/" or path.endswith(".html"):
            rebuild_if_needed()
            if _state["error"]:
                body = ("<!doctype html><meta charset='utf-8'><title>生成失败</title>"
                        "<h2 style='color:#b42318'>网站生成失败，请检查刚才修改的正文</h2><pre style='white-space:pre-wrap'>"
                        + _state["error"].replace("&", "&amp;").replace("<", "&lt;") + "</pre>").encode("utf-8")
                self.send_response(500)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
        super().do_GET()


def main():
    if sys.stdout is None:  # 用 pythonw 启动时没有输出窗口
        sys.stdout = sys.stderr = open(os.devnull, "w", encoding="utf-8")
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
    rebuild_if_needed(force=True)
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)

    def watchdog():
        while True:
            time.sleep(30)
            if time.time() - _state["last"] > IDLE_MINUTES * 60:
                server.shutdown()
                return

    threading.Thread(target=watchdog, daemon=True).start()
    print(f"预览服务已启动：http://127.0.0.1:{port}/index.html", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
