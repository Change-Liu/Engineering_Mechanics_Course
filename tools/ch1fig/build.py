"""生成第 1 章 SVG 插图到 assets/chapter1/。"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import fig
import figs_a  # noqa
import figs_b  # noqa
import figs_c  # noqa
out = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parents[2] / 'assets/chapter1')
out.mkdir(parents=True, exist_ok=True)
for name, fn in fig.FIGS.items():
    (out / f'{name}.svg').write_text(fn().svg(), encoding='utf-8')
    print(name)
