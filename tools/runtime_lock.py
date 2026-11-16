"""冻结（发布）一个运行库版本：记录 runtime/<版本>/ 中每个文件的指纹到 runtime/checksums.json。

用法：python tools/runtime_lock.py 1.5
冻结后，发布程序会检查该版本是否被改动；改动过的已发布版本无法发布。
要修改运行库，请复制为新版本目录（如 1.6），在 runtime.json 中写明 version、source、changes、released，再冻结新版本。
已冻结的版本不能重新冻结（避免把改动“洗白”）；确需更正，只能发布新版本。
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build_course import ROOT, runtime_files_hash  # noqa: E402


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    version = sys.argv[1]
    runtime_dir = ROOT / "runtime" / version
    if not (runtime_dir / "runtime.json").exists():
        print(f"没有找到运行库 runtime/{version}/runtime.json")
        return 1
    info = json.loads((runtime_dir / "runtime.json").read_text(encoding="utf-8"))
    if info.get("version") != version or not info.get("released"):
        print(f"runtime/{version}/runtime.json 中的 version 必须是 {version}，并写明 released（发布日期）")
        return 1
    lock_file = ROOT / "runtime" / "checksums.json"
    locks = json.loads(lock_file.read_text(encoding="utf-8")) if lock_file.exists() else {}
    if version in locks:
        print(f"运行库 {version} 已冻结，不能重新冻结。需要修改时请复制为新版本。")
        return 1
    locks[version] = runtime_files_hash(runtime_dir)
    lock_file.write_text(json.dumps(dict(sorted(locks.items())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"运行库 {version} 已冻结：{len(locks[version])} 个文件")
    return 0


if __name__ == "__main__":
    sys.exit(main())
