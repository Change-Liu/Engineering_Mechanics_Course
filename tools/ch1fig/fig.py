"""第 1 章插图：按课件示意图用 SVG 重绘。
运行：python3 fig.py <输出目录>
颜色约定：构件 C_BODY/C_EDGE，主动力 C_P（棕），约束力 C_F（蓝），辅助线 C_AUX（灰）。
"""
import math
import sys
from pathlib import Path

C_INK = '#263b3a'
C_BODY = '#c4e6df'
C_EDGE = '#2d7b70'
C_F = '#2b7db5'
C_P = '#ad512c'
C_AUX = '#8a989f'
C_SOFT = '#e6ebe9'
SERIF = "'Times New Roman',Times,serif"
SANS = "'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif"


class Fig:
    def __init__(self, w, h, title):
        self.w, self.h, self.title, self.parts = w, h, title, []
        self.oy = 0

    def add(self, s):
        self.parts.append(s)

    # ---------- 基本图元 ----------
    def line(self, x1, y1, x2, y2, c=C_INK, w=2, extra=''):
        self.add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" {extra}/>')

    def dash(self, x1, y1, x2, y2, c=C_AUX, w=1.3, pat='6 5'):
        self.line(x1, y1, x2, y2, c, w, f'stroke-dasharray="{pat}"')

    def chain(self, x1, y1, x2, y2, c=C_AUX):
        self.line(x1, y1, x2, y2, c, 1.2, 'stroke-dasharray="14 4 3 4"')

    def circle(self, cx, cy, r, fill=C_BODY, c=C_EDGE, w=2, extra=''):
        self.add(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{fill}" stroke="{c}" stroke-width="{w}" {extra}/>')

    def path(self, d, fill='none', c=C_INK, w=2, extra=''):
        self.add(f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>')

    def rect(self, x, y, w, h, fill=C_BODY, c=C_EDGE, sw=2, extra=''):
        self.add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{c}" stroke-width="{sw}" {extra}/>')

    def arrow(self, x1, y1, x2, y2, c=C_F, w=2.6, head=11):
        """从 (x1,y1) 指向 (x2,y2)，箭头在终点。"""
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        ux, uy = dx / L, dy / L
        bx, by = x2 - ux * head, y2 - uy * head
        self.line(x1, y1, bx, by, c, w)
        hw = head * 0.42
        self.add(f'<path d="M{x2:.1f} {y2:.1f}L{bx - uy * hw:.1f} {by + ux * hw:.1f}L{bx + uy * hw:.1f} {by - ux * hw:.1f}Z" fill="{c}"/>')

    def arrow_to(self, x, y, ang_deg, length, c=C_F, **k):
        """箭头指向点 (x,y)，箭杆从 ang 方向（数学角，y 向上）来。"""
        a = math.radians(ang_deg)
        self.arrow(x + length * math.cos(a), y - length * math.sin(a), x, y, c, **k)

    def arrow_from(self, x, y, ang_deg, length, c=C_F, **k):
        a = math.radians(ang_deg)
        self.arrow(x, y, x + length * math.cos(a), y - length * math.sin(a), c, **k)

    def moment(self, cx, cy, r, a0, a1, c=C_F, w=2.6):
        """圆弧力偶，从角 a0 转到 a1（数学角，逆时针为正），箭头在 a1。"""
        p0 = (cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0)))
        p1 = (cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1)))
        large = 1 if abs(a1 - a0) > 180 else 0
        sweep = 0 if a1 > a0 else 1
        self.path(f'M{p0[0]:.1f} {p0[1]:.1f}A{r} {r} 0 {large} {sweep} {p1[0]:.1f} {p1[1]:.1f}', c=c, w=w)
        # 箭头沿切线
        t = math.radians(a1)
        s = 1 if a1 > a0 else -1
        tx, ty = -math.sin(t) * s, -math.cos(t) * s
        self.arrow(p1[0] - tx * 4, p1[1] - ty * 4, p1[0] + tx * 7, p1[1] + ty * 7, c, w=w, head=11)

    def text(self, x, y, s, c=C_INK, size=15, anchor='middle', font=SANS, extra=''):
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" font-family="{font}" font-size="{size}" fill="{c}" text-anchor="{anchor}" {extra}>{s}</text>')

    def sym(self, x, y, base, sub='', prime=False, c=C_INK, size=20, bold=True, anchor='middle', sub_upright=False):
        """力学符号：粗斜体主体 + 撇号 + 下标。"""
        fw = 'bold' if bold else 'normal'
        p = '′' if prime else ''
        sub_style = 'normal' if sub_upright else 'italic'
        s = f'<tspan font-weight="{fw}" font-style="italic">{base}</tspan>'
        if p:
            s += f'<tspan font-style="normal">{p}</tspan>'
        if sub:
            s += f'<tspan font-size="{size * 0.68:.1f}" dy="{size * 0.28:.1f}" font-style="{sub_style}">{sub}</tspan>'
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" font-family="{SERIF}" font-size="{size}" fill="{c}" text-anchor="{anchor}">{s}</text>')

    def pt(self, x, y, s, size=19, c=C_INK):
        """点名：斜体细字母。"""
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" font-family="{SERIF}" font-size="{size}" font-style="italic" fill="{c}" text-anchor="middle">{s}</text>')

    def caption(self, x, y, s):
        self.text(x, y, s, c='#5b6b70', size=14)

    # ---------- 力学构件 ----------
    def hatch(self, x1, y1, x2, y2, side=1, step=9, depth=8):
        """沿 (x1,y1)-(x2,y2) 画支承线及短斜线；side=1 在线段前进方向的右侧。"""
        self.line(x1, y1, x2, y2, C_INK, 2)
        L = math.hypot(x2 - x1, y2 - y1)
        ux, uy = (x2 - x1) / L, (y2 - y1) / L
        nx, ny = -uy * side, ux * side
        n = int(L // step)
        for i in range(n + 1):
            px, py = x1 + ux * i * step, y1 + uy * i * step
            self.line(px, py, px + nx * depth - ux * depth * 0.8, py + ny * depth - uy * depth * 0.8, C_INK, 1.1)

    def ground(self, x, y, w):
        self.hatch(x, y, x + w, y, side=1)

    def ceiling(self, x, y, w):
        self.hatch(x + w, y, x, y, side=1)

    def wall_left(self, x, y1, y2):
        """墙在左侧，构件在 x 右边。"""
        self.hatch(x, y1, x, y2, side=1)

    def wall_right(self, x, y1, y2):
        self.hatch(x, y2, x, y1, side=1)

    def pin(self, x, y, r=5, c=C_INK):
        self.circle(x, y, r, '#fff', c, 2)

    def pin_support(self, x, y, h=24, half=15):
        self.path(f'M{x} {y}L{x - half} {y + h}L{x + half} {y + h}Z', fill='#fff', c=C_INK)
        self.ground(x - half - 8, y + h, 2 * half + 16)
        self.pin(x, y)

    def roller_support(self, x, y, h=18, half=14, ang=0):
        """活动铰支座；ang 为支承面倾角（度，逆时针为正）。"""
        g = f'<g transform="rotate({-ang} {x} {y})">'
        sub = Fig(0, 0, '')
        sub.path(f'M{x} {y}L{x - half} {y + h}L{x + half} {y + h}Z', fill='#fff', c=C_INK)
        for d in (-8, 8):
            sub.circle(x + d, y + h + 5, 4.5, '#fff', C_INK, 1.6)
        sub.pin(x, y)
        self.add(g + ''.join(sub.parts) + '</g>')

    def bar(self, x1, y1, x2, y2, t=10, fill=C_BODY, c=C_EDGE):
        L = math.hypot(x2 - x1, y2 - y1)
        nx, ny = -(y2 - y1) / L * t / 2, (x2 - x1) / L * t / 2
        self.path(f'M{x1 + nx:.1f} {y1 + ny:.1f}L{x2 + nx:.1f} {y2 + ny:.1f}L{x2 - nx:.1f} {y2 - ny:.1f}L{x1 - nx:.1f} {y1 - ny:.1f}Z', fill=fill, c=c)

    def rbar(self, x1, y1, x2, y2, t=16, fill='#fff', c=C_EDGE):
        """圆头连杆。"""
        self.line(x1, y1, x2, y2, c, t + 4)
        self.line(x1, y1, x2, y2, fill, t)

    def weight(self, x, y, w=34, h=28):
        self.rect(x - w / 2, y, w, h, '#d9e1e4', C_INK, 2)

    def angle_arc(self, cx, cy, r, a0, a1, label='', lr=None, size=15, c=C_INK):
        p0 = (cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0)))
        p1 = (cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1)))
        sweep = 0 if a1 > a0 else 1
        self.path(f'M{p0[0]:.1f} {p0[1]:.1f}A{r} {r} 0 0 {sweep} {p1[0]:.1f} {p1[1]:.1f}', c=c, w=1.3)
        if label:
            am = math.radians((a0 + a1) / 2)
            lr = lr or r + 14
            self.add(f'<text x="{cx + lr * math.cos(am):.1f}" y="{cy - lr * math.sin(am) + 5:.1f}" font-family="{SERIF}" font-size="{size}" fill="{c}" text-anchor="middle">{label}</text>')

    def svg(self):
        body = '\n  '.join(self.parts)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}" role="img" aria-label="{self.title}">\n'
                f'  <title>{self.title}</title>\n  <rect width="100%" height="100%" fill="#fff"/>\n  <g transform="translate(0 {self.oy})">\n  {body}\n  </g>\n</svg>\n')


def polar(cx, cy, r, ang):
    a = math.radians(ang)
    return cx + r * math.cos(a), cy - r * math.sin(a)


FIGS = {}


def fig(name):
    def deco(fn):
        FIGS[name] = fn
        return fn
    return deco
