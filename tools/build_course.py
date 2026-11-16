"""课程网站发布程序（阶段 0 版本）。

把 pages/ 下的正文按 outline.json 的顺序、用 course.json 指定的运行库版本拼装成完整网页，
连同图片、互动卡片、运行库等一起输出到 dist/ 文件夹，并做发布前检查。
dist/ 是自动生成的网站，每次运行都会清空重建，请勿在其中修改。

用法：
    python tools/build_course.py            生成 dist/ 并检查
    python tools/build_course.py --check    只检查，不写文件
    python tools/build_course.py --strict   有问题时以错误结束（GitHub 自动发布用，避免发布缺视频、缺图片的网站）
新手教师可直接双击课程文件夹中的“预览网站.cmd”或“发布网站.cmd”。

正文文件格式：pages/<文件名> 开头是 <!--page {...} --> 页面设置（JSON），其后是 <main> 内的正文。
页面设置中以 runtime: 开头的样式和脚本来自运行库 runtime/<版本>/，其余是本课程自己的文件。
"""
import hashlib
import html
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "dist"


def load_json(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def read_page(name, text=None):
    if text is None:
        text = (ROOT / "pages" / name).read_text(encoding="utf-8")
    m = re.match(r"<!--page\s*(\{.*?\})\s*-->", text, re.S)
    if not m:
        raise SystemExit(f"pages/{name} 缺少开头的 <!--page {{...}} --> 页面设置")
    return json.loads(m.group(1)), text[m.end():]


def sections(body):
    """返回正文中带 h2 的小节：[(小节 id, 标题文字)]，用于生成侧栏目录。"""
    out = []
    for h in re.finditer(r"<h2[^>]*>(.*?)</h2>", body, re.S):
        opens = list(re.finditer(r'<section\b[^>]*\bid="([^"]+)"', body[:h.start()]))
        if not opens:
            continue
        label = re.sub(r"<[^>]+>", "", h.group(1)).strip()
        out.append((opens[-1].group(1), re.sub(r"\s+", " ", label)))
    return out


def asset_url(ref, runtime_path, runtime):
    if ref.startswith("runtime:"):
        return f"{runtime_path}/{ref[len('runtime:'):]}?v={runtime}"
    if "?" in ref or re.match(r"^[a-z]+://", ref):
        return ref
    f = ROOT / ref
    if f.is_file():
        return f"{ref}?v={hashlib.sha1(f.read_bytes()).hexdigest()[:8]}"
    return ref


TAG = re.compile(r"\\tag\{([^}]*)\}")
EQREF = re.compile(r"\{\{eq:([^{}\s]+)\}\}")


def number_equations(outline, metas, bodies, problems):
    """公式自动编号：正文中写 \\tag{#名称}，发布时按出现顺序替换为“章号.序号”（如 4.12）；
    名称以 .a、.b…结尾的连续几个公式共用一个序号并加字母（如 1.6a、1.6b）。
    正文中用 {{eq:名称}} 引用编号（可跨页面），发布时替换为编号文字。
    仍可直接手写 \\tag{4.12}，其后的自动编号接着它继续。"""
    labels, seen = {}, set()
    for page in outline["pages"]:
        f = page["file"]
        math = metas[f].get("math", {})
        prefix = math.get("numberPrefix", math.get("tagPrefix", ""))
        state = {"n": 0, "base": None}

        def tag(m, f=f, prefix=prefix, state=state):
            text = m.group(1).strip()
            if not text.startswith("#"):
                lit = re.fullmatch(re.escape(prefix) + r"(\d+)([a-z]?)", text) if prefix else None
                if lit:
                    state["n"], state["base"] = int(lit.group(1)), None
                return m.group(0)
            label = text[1:]
            sub = re.fullmatch(r"(.+)\.([a-z])", label)
            if sub:
                if sub.group(1) != state["base"]:
                    state["n"] += 1
                    state["base"] = sub.group(1)
                    labels.setdefault(sub.group(1), (f"{prefix}{state['n']}", f))
                number = f"{prefix}{state['n']}{sub.group(2)}"
            else:
                state["n"] += 1
                state["base"] = None
                number = f"{prefix}{state['n']}"
            if label in seen:
                problems.append(f"{f}: 公式名称重复 #{label}")
            seen.add(label)
            labels[label] = (number, f)
            return "\\tag{" + number + "}"

        bodies[f] = TAG.sub(tag, bodies[f])
    for f in bodies:
        def ref(m, f=f):
            if m.group(1) in labels:
                return labels[m.group(1)][0]
            problems.append(f"{f}: 引用的公式名称不存在 {{{{eq:{m.group(1)}}}}}")
            return m.group(0)
        bodies[f] = EQREF.sub(ref, bodies[f])
    return labels


BLOCK_TAG = re.compile(r'<([a-zA-Z][\w-]*)(\s[^<>]*?)?\sdata-block="([^"]+)"([^<>]*)>')


def expand_blocks(name, body, blocks, problems):
    """教学块：正文中写 <div data-block="formula">，发布时按运行库 runtime.json 的 blocks 表
    展开为 <div class="formula-panel">；元素本身的 class 接在后面。"""
    def one(m):
        tag, before, kind, after = m.group(1), m.group(2) or "", m.group(3), m.group(4)
        spec = blocks.get(kind)
        if spec is None:
            problems.append(f"{name}: 未知的教学块 data-block=\"{kind}\"（运行库中可用：{'、'.join(blocks) or '无'}）")
            return m.group(0)
        extra = ""
        attrs = before + "\x00" + after
        c = re.search(r'\sclass="([^"]*)"', attrs)
        if c:
            extra = " " + c.group(1)
            attrs = attrs[:c.start()] + attrs[c.end():]
        before, after = attrs.split("\x00")
        fixed = spec.get("attrs", "")
        name_only = fixed.strip().split("=")[0]
        if name_only and re.search(r"\s" + re.escape(name_only) + r"[\s=]", " " + before + after + " "):
            fixed = ""  # 元素已自带该属性（例如 data-interactive-card="卡片名"），不再重复添加
        return f'<{tag}{before} class="{spec["class"]}{extra}"{fixed}{after}>'
    return BLOCK_TAG.sub(one, body)


def mathjax_config(math):
    tex = ['inlineMath: [["\\\\(", "\\\\)"]]', 'displayMath: [["\\\\[", "\\\\]"]]', "processEscapes: true"]
    parts = []
    if math.get("tagPrefix"):
        parts.append('loader: { load: ["[tex]/tagformat"] }')
        tex = ['packages: { "[+]": ["tagformat"] }'] + tex + [
            'tags: "ams"', 'tagformat: { number: function (n) { return "%s" + n; } }' % math["tagPrefix"]]
    elif math.get("tags"):
        tex.append('tags: "ams"')
    parts.append("tex: {\n        " + ",\n        ".join(tex) + "\n      }")
    parts.append('svg: { fontCache: "global" }')
    if math.get("equationWidth"):
        parts.append(
            "startup: {\n        pageReady: function () {\n          return MathJax.startup.defaultPageReady().then(function () {\n"
            "            document.querySelectorAll('.textbook-equation mjx-container > svg').forEach(function (svg) {\n"
            "              if (svg.style.minWidth) { svg.style.setProperty('--equation-width', svg.style.minWidth); }\n"
            "            });\n          });\n        }\n      }")
    return "    window.MathJax = {\n      " + ",\n      ".join(parts) + "\n    };"


def sidebar(outline, toc, current):
    blocks = []
    for page in outline["pages"]:
        f = page["file"]
        here = f == current
        attrs = (" " + page["navAttrs"]) if page.get("navAttrs") else ""
        lines = [f'      <details class="sidebar-chapter"{attrs}{" open" if here else ""}>',
                 f'        <summary>{page["nav"]}</summary>']
        entries = ([(page["navIntro"]["id"], page["navIntro"]["label"])] if page.get("navIntro") else []) + toc[f]
        for i, (sid, label) in enumerate(entries):
            href = f"#{sid}" if here else f"{f}#{sid}"
            active = ' class="is-active"' if here and i == 0 else ""
            lines.append(f'        <a href="{href}"{active}>{label}</a>')
        lines.append("      </details>")
        blocks.append("\n".join(lines))
    return "\n".join(blocks)


def check(name, body, pages, toc, problems):
    ids = re.findall(r'\bid="([^"]+)"', body)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        problems.append(f"{name}: 重复的 id {dup[:5]}")
    for attr in re.findall(r'\b(?:src|href)="([^"#?]+)(?:[?#][^"]*)?"', body):
        if re.match(r"^(?:[a-z]+:|//|data:)", attr) or attr.endswith("/"):
            continue
        if attr not in pages and not (ROOT / html.unescape(attr)).exists():
            problems.append(f"{name}: 引用的文件不存在 {attr}")
    for target, anchor in re.findall(r'href="([a-z0-9-]+\.html)#([^"]+)"', body):
        if target in pages and f'id="{anchor}"' not in pages[target]:
            problems.append(f"{name}: 链接的锚点不存在 {target}#{anchor}")
    for card in sorted(set(re.findall(r'src="assets/interactive/([^/"]+)/index\.html', body))):
        if not (ROOT / "assets/interactive" / card / "card.json").is_file():
            problems.append(f"{name}: 互动卡片缺少说明文件 assets/interactive/{card}/card.json")
    for anchor in re.findall(r'href="#([^"]+)"', body):
        if f'id="{anchor}"' not in body:
            problems.append(f"{name}: 页内锚点不存在 #{anchor}")


def _write(dst, data=None, src=None):
    """写入一个文件；遇到只读文件先去掉只读属性再重试。"""
    import os
    import stat
    dst.parent.mkdir(parents=True, exist_ok=True)
    for attempt in (1, 2):
        try:
            if src is not None:
                shutil.copy2(src, dst)
            else:
                dst.write_text(data, encoding="utf-8")
            return
        except PermissionError:
            if attempt == 2 or not dst.exists():
                raise
            os.chmod(dst, stat.S_IWRITE | stat.S_IREAD)


def publish(course, runtime, outputs):
    """把网站同步到 dist/：写入生成的页面，复制运行库、course.json 中 publish 列出的目录，
    以及页面直接引用、但不在这些目录中的单个文件（如 artifacts/ 中的视频）。
    只复制有变化的文件，并删除 dist/ 中多余的旧文件；个别文件被占用而删不掉时只提示，不中断。"""
    files = {}   # dist 中的相对路径 -> 源文件（Path）或页面内容（str）
    for d in [f"runtime/{runtime}"] + course.get("publish", []):
        for path in (ROOT / d).rglob("*"):
            rel = path.relative_to(ROOT)
            if (path.is_file() and path.suffix != ".blend"
                    and not any(part.startswith(".") or part == "__pycache__" for part in rel.parts)):
                files[rel.as_posix()] = path
    for f, out in outputs.items():
        files[f] = out
        for ref in re.findall(r'\b(?:src|href)="([^"#?]+)(?:[?#][^"]*)?"', out):
            if re.match(r"^(?:[a-z]+:|//|data:)", ref):
                continue
            src = ROOT / html.unescape(ref)
            if src.is_file():
                files.setdefault(pathlib.PurePosixPath(html.unescape(ref)).as_posix(), src)
    files["自动生成-请勿修改.txt"] = (
        "本文件夹由 tools/build_course.py 自动生成，每次运行都会同步更新。\n"
        "修改正文请编辑 pages/ 下的文件，然后双击“预览网站.cmd”或“发布网站.cmd”。\n")
    OUT.mkdir(exist_ok=True)
    for rel, item in files.items():
        dst = OUT / rel
        if isinstance(item, str):
            if dst.is_file() and dst.read_text(encoding="utf-8") == item:
                continue
            _write(dst, data=item)
        else:
            st = item.stat()
            if dst.is_file():
                dt = dst.stat()
                if dt.st_size == st.st_size and int(dt.st_mtime) == int(st.st_mtime):
                    continue
            _write(dst, src=item)
    leftovers = []
    for path in sorted(OUT.rglob("*"), key=lambda p: len(p.parts), reverse=True):
        rel = path.relative_to(OUT).as_posix()
        try:
            if path.is_file() and rel not in files:
                path.unlink()
            elif path.is_dir() and not any(path.iterdir()):
                path.rmdir()
        except OSError:
            leftovers.append(rel)
    if leftovers:
        print(f"  提示：dist/ 中有 {len(leftovers)} 个旧文件或文件夹暂时删不掉（可能被其他程序占用），不影响网站使用。")


def runtime_files_hash(runtime_dir):
    """运行库目录中每个文件的 SHA-256（键为相对路径，统一用 /）。"""
    return {f.relative_to(runtime_dir).as_posix(): hashlib.sha256(f.read_bytes()).hexdigest()
            for f in sorted(runtime_dir.rglob("*")) if f.is_file()}


def verify_runtime(runtime, runtime_dir, problems):
    """已发布的运行库不得改动：与 runtime/checksums.json 记录的指纹比对。
    要修改运行库，请复制为新版本（如 1.5 → 1.6），改完后用 python tools/runtime_lock.py 1.6 冻结。"""
    lock_file = ROOT / "runtime" / "checksums.json"
    if not lock_file.exists():
        return
    locked = json.loads(lock_file.read_text(encoding="utf-8")).get(runtime)
    if locked is None:
        print(f"  提示：运行库 {runtime} 尚未冻结（开发中），发布前请运行 python tools/runtime_lock.py {runtime}")
        return
    current = runtime_files_hash(runtime_dir)
    changed = sorted(k for k in set(locked) | set(current) if locked.get(k) != current.get(k))
    if changed:
        # 不允许带着被改动的已发布运行库生成网站：直接停止，避免学生浏览器里的缓存与新文件不一致
        raise SystemExit(f"停止：运行库 {runtime} 已发布，但这些文件与发布时不同：{'、'.join(changed[:8])}"
                         f"{' 等' if len(changed) > 8 else ''}。请恢复原文件，或复制为新版本（如 runtime/1.6）后再修改。")


def build(write=True, quiet=False, override=None):
    """override：{页面文件: 页面全文}，用尚未保存的正文代替文件内容（在线编辑的预览使用，此时不写入 dist/）。"""
    course, outline = load_json("course.json"), load_json("outline.json")
    runtime = course["runtime"]
    runtime_dir = ROOT / "runtime" / runtime
    runtime_path = f"runtime/{runtime}"
    runtime_info = json.loads((runtime_dir / "runtime.json").read_text(encoding="utf-8"))
    shell = (runtime_dir / runtime_info["templates"]["page"]).read_text(encoding="utf-8")
    ai_chat = (runtime_dir / runtime_info["templates"]["aiChat"]).read_text(encoding="utf-8")
    ai_chat = ai_chat.replace("{{RUNTIME_PATH}}", runtime_path)
    blocks = runtime_info.get("blocks", {})
    metas, bodies = {}, {}
    for page in outline["pages"]:
        metas[page["file"]], bodies[page["file"]] = read_page(page["file"], (override or {}).get(page["file"]))
    problems, outputs = [], {}
    verify_runtime(runtime, runtime_dir, problems)
    number_equations(outline, metas, bodies, problems)
    for f in bodies:
        bodies[f] = expand_blocks(f, bodies[f], blocks, problems)
    toc = {f: sections(b) for f, b in bodies.items()}
    for f in bodies:
        check(f, bodies[f], bodies, toc, problems)
    for page in outline["pages"]:
        f, meta = page["file"], metas[page["file"]]
        styles = "\n".join(f'  <link rel="stylesheet" href="{asset_url(s, runtime_path, runtime)}" />' for s in meta["styles"])
        head_scripts = "\n".join(
            f'  <script{" defer" if (s.get("defer", True) if isinstance(s, dict) else True) else ""} '
            f'src="{asset_url(s["src"] if isinstance(s, dict) else s, runtime_path, runtime)}"></script>'
            for s in meta["headScripts"])
        scripts = "\n".join(
            f'  <script src="{asset_url(s["src"], runtime_path, runtime)}"{" defer" if s.get("defer") else ""}></script>'
            for s in meta["scripts"])
        values = {
            "FILE": f, "RUNTIME": runtime, "RUNTIME_PATH": runtime_path, "TITLE": meta["title"],
            "STYLES": styles, "MATHJAX_CONFIG": mathjax_config(meta["math"]), "HEAD_SCRIPTS": head_scripts,
            "BODY_CLASS": meta["bodyClass"], "BRAND_HREF": meta["brand"]["href"], "BRAND_LABEL": meta["brand"]["ariaLabel"],
            "BRAND_TITLE": meta["brand"]["title"], "EMBLEM": course["brand"]["emblem"], "EMBLEM_ALT": course["brand"]["emblemAlt"],
            "LOGO": course["brand"]["logo"], "LOGO_ALT": course["brand"]["logoAlt"], "COURSE_NAME": course["name"],
            "COURSE_NAME_EN": course["nameEn"], "SIDEBAR_LABEL": meta["sidebarLabel"], "SIDEBAR": sidebar(outline, toc, f),
            "BODY": bodies[f], "FOOTER": course["footer"], "SCRIPTS": scripts,
            "COURSE_CONFIG": json.dumps({"links": course.get("links", [])}, ensure_ascii=False).replace("</", "<\\/"),
            "AI_CHAT": ai_chat.replace("{{AI_WELCOME}}", meta["aiWelcome"]) if meta.get("aiWelcome") else "",
        }
        out = re.sub(r"\{\{([A-Z_]+)\}\}", lambda m: values[m.group(1)], shell)
        outputs[f] = out
    if write:
        publish(course, runtime, outputs)
    if not quiet:
        print(f"运行库 {runtime}，共 {len(bodies)} 个页面" + ("，已生成到 dist/ 文件夹" if write else "，仅检查"))
        for p in problems:
            print("  ! " + p)
        print("检查完成：" + ("未发现问题" if not problems else f"{len(problems)} 项需要注意"))
    return problems, outputs


def preview(name):
    """在线编辑的预览：从标准输入读入修改后的页面全文，按发布时完全相同的方式生成该页面，输出到标准输出。"""
    text = sys.stdin.buffer.read().decode("utf-8")
    problems, outputs = build(write=False, quiet=True, override={name: text})
    out = outputs[name]
    mine = [p for p in problems if p.startswith(name + ":")]
    if mine:
        items = "".join("<li>" + p.replace("&", "&amp;").replace("<", "&lt;") + "</li>" for p in mine)
        banner = ('<div style="position:sticky;top:0;z-index:9999;background:#fff4dc;color:#7a4b00;padding:8px 14px;'
                  'border-bottom:1px solid #e9c46a;font-size:14px"><b>发布前需要处理：</b><ul style="margin:4px 0 0 18px">' + items + "</ul></div>")
        out = re.sub(r"(<body\b[^>]*>)", lambda m: m.group(1) + banner, out, count=1)
    sys.stdout.buffer.write(out.encode("utf-8"))


if __name__ == "__main__":
    if "--preview" in sys.argv:
        preview(sys.argv[sys.argv.index("--preview") + 1])
        sys.exit(0)
    found, _ = build(write="--check" not in sys.argv)
    if found and "--strict" in sys.argv:  # GitHub 自动发布时使用：有缺失文件、坏链接等问题就不发布
        sys.exit(1)
