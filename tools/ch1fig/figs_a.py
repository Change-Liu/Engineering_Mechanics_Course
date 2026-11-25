"""1.2–1.3 节插图。"""
import math
from fig import Fig, fig, polar, C_INK, C_BODY, C_EDGE, C_F, C_P, C_AUX, C_SOFT


@fig('force-point')
def _():
    f = Fig(620, 250, '力的作用点与力的矢量表示')
    # 左：作用点不同
    f.ground(40, 200, 240)
    f.rect(130, 90, 110, 110)
    f.pt(122, 82, 'C'); f.pt(118, 194, 'A')
    f.arrow(50, 98, 128, 98, C_P)
    f.add('<line x1="50" y1="98" x2="117" y2="98" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/>')
    f.arrow(50, 172, 128, 172, C_P)
    f.sym(60, 88, 'F', c=C_P); f.sym(60, 162, 'F', c=C_P)
    f.caption(160, 240, '大小、方向相同，作用点不同')
    # 右：矢量
    f.add('<ellipse cx="460" cy="130" rx="125" ry="58" fill="#f3f7f6" stroke="#9fb3ae" stroke-width="1.5"/>')
    f.dash(325, 175, 600, 80, C_AUX)
    f.arrow(395, 152, 520, 109, C_P, w=3.4, head=14)
    f.circle(395, 152, 4.5, C_INK, C_INK, 1)
    f.pt(392, 178, 'A'); f.pt(532, 100, 'B'); f.sym(455, 120, 'F', c=C_P)
    f.text(598, 72, '作用线', size=13, c=C_AUX, anchor='end')
    f.caption(460, 240, '力的矢量表示：起点 A 为作用点')
    return f


@fig('equivalent-systems')
def _():
    f = Fig(600, 190, '等效力系')
    for cx in (140, 430):
        f.add(f'<ellipse cx="{cx}" cy="95" rx="70" ry="22" fill="{C_SOFT}" stroke="#9fb3ae" stroke-width="1.5"/>')
    f.arrow(120, 92, 70, 52, C_P); f.sym(56, 52, 'F', '1', c=C_P)
    f.arrow(130, 100, 72, 130, C_P); f.sym(56, 146, 'F', '2', c=C_P)
    f.arrow(165, 98, 205, 132, C_P); f.sym(218, 150, 'F', 'n', c=C_P)
    f.text(180, 70, '⋯', size=16, c=C_AUX)
    f.text(285, 104, '≡', size=34, c=C_EDGE)
    f.arrow(410, 92, 372, 52, C_P); f.sym(356, 50, 'F', '1', True, c=C_P)
    f.arrow(440, 96, 488, 46, C_P); f.sym(500, 40, 'F', '2', True, c=C_P)
    f.arrow(470, 95, 560, 95, C_P); f.sym(574, 112, 'F', 'm', True, c=C_P)
    f.caption(140, 180, '力系 {F₁, F₂, …, Fₙ}')
    f.caption(450, 180, '力系 {F₁′, F₂′, …, Fₘ′}')
    return f


@fig('two-force-member')
def _():
    f = Fig(520, 270, '二力构件')
    A, B = (150, 90), (360, 190)
    # 弯曲构件
    f.path('M150 90 C 180 20, 330 20, 390 120 C 410 160, 390 205, 360 190 C 300 160, 220 170, 190 150 C 160 130, 130 110, 150 90 Z',
           fill=C_BODY, c=C_EDGE)
    ux, uy = (B[0] - A[0]), (B[1] - A[1])
    L = math.hypot(ux, uy); ux, uy = ux / L, uy / L
    f.dash(A[0] - ux * 110, A[1] - uy * 110, B[0] + ux * 110, B[1] + uy * 110)
    f.arrow(A[0], A[1], A[0] - ux * 85, A[1] - uy * 85, C_P)
    f.arrow(B[0], B[1], B[0] + ux * 85, B[1] + uy * 85, C_P)
    f.pin(*A, r=6); f.pin(*B, r=6)
    f.pt(160, 118, 'A'); f.pt(352, 220, 'B')
    f.sym(60, 72, 'F', c=C_P); f.sym(450, 258, 'F', prime=True, c=C_P)
    return f


@fig('transmissibility')
def _():
    f = Fig(840, 150, '力的可传性')
    xs = [10, 220, 430, 640]
    for i, x in enumerate(xs):
        f.rect(x + 45, 55, 95, 34)
        f.pt(x + 49, 112, 'A'); f.pt(x + 136, 112, 'B')
        if i < 3:
            f.text(x + 201, 80, '=', size=22, c=C_EDGE)
    def fa(x, op=1):
        f.add(f'<g opacity="{op}">'); f.arrow(x + 3, 72, x + 45, 72, C_P); f.add('</g>')
        if op == 1: f.sym(x + 16, 62, 'F', c=C_P)
    def fb(x):
        f.arrow(x + 140, 72, x + 180, 72, C_P); f.sym(x + 168, 62, 'F', c=C_P)
    def fb2(x, op=1):
        f.add(f'<g opacity="{op}">'); f.arrow(x + 140, 66, x + 100, 66, C_F, w=2.2); f.add('</g>')
        if op == 1: f.sym(x + 110, 52, 'F', c=C_F, size=17)
    x = xs[0]; fa(x)
    x = xs[1]; fa(x); fb(x); fb2(x)
    x = xs[2]; fa(x, .3); fb(x); fb2(x, .3)
    f.line(x + 12, 62, x + 34, 82, '#c0392b', 2); f.line(x + 12, 82, x + 34, 62, '#c0392b', 2)
    f.line(x + 110, 56, x + 130, 76, '#c0392b', 2); f.line(x + 110, 76, x + 130, 56, '#c0392b', 2)
    x = xs[3]; fb(x)
    for x, s in zip(xs, ['原力系', '在 B 加一对平衡力', '减去另一对平衡力', '力移到了 B 点']):
        f.caption(x + 92, 140, s)
    return f


@fig('action-reaction')
def _():
    f = Fig(640, 260, '作用力与反作用力')
    blobA = 'c 18 -6 34 6 30 26 c -2 18 -24 28 -40 20 c -18 -8 -20 -38 10 -46 z'
    blobB = 'c 16 -12 40 -4 42 16 c 2 20 -20 32 -38 24 c -16 -6 -18 -32 -4 -40 z'
    # 接触状态
    f.path('M44 120 ' + blobA, fill='#cdeef0', c=C_EDGE)
    f.path('M74 78 ' + blobB, fill='#f7efc6', c='#a88f2a')
    f.pt(56, 150, 'A'); f.pt(96, 106, 'B')
    f.text(160, 128, '→', size=26, c=C_AUX)
    # 分离
    f.path('M214 170 ' + blobA, fill='#cdeef0', c=C_EDGE)
    f.path('M292 74 ' + blobB, fill='#f7efc6', c='#a88f2a')
    f.pt(226, 200, 'A'); f.pt(314, 102, 'B')
    f.dash(232, 160, 300, 80)
    f.arrow(256, 132, 290, 92, C_F); f.sym(258, 104, 'F', c=C_F)
    f.arrow(268, 118, 234, 158, C_P); f.sym(278, 160, 'F', prime=True, c=C_P)
    f.caption(180, 248, 'F 与 F′ 等值、反向、共线，分别作用在 B 和 A 上')
    # 绳与小球
    f.ceiling(430, 40, 60); f.line(460, 40, 460, 120, C_INK, 2.5)
    f.circle(460, 145, 25); f.arrow(460, 145, 460, 205, C_P); f.sym(476, 206, 'P', c=C_P)
    f.ceiling(540, 40, 60); f.line(570, 40, 570, 92, C_INK, 2.5)
    f.arrow(570, 70, 570, 100, C_F, head=9); f.sym(592, 92, 'F', 'T', True, c=C_F, sub_upright=True)
    f.circle(570, 160, 25); f.arrow(570, 135, 570, 104, C_F, head=9)
    f.sym(548, 126, 'F', 'T', c=C_F, sub_upright=True, anchor='end')
    f.arrow(570, 160, 570, 222, C_P); f.sym(586, 222, 'P', c=C_P)
    f.caption(520, 248, '绳对球、球对绳的拉力')
    return f


@fig('rigidization')
def _():
    f = Fig(640, 230, '刚化原理')

    def rope(x, y, w):
        f.rect(x, y - 8, w, 16, '#efe2c4', '#9b7f45', 1.5, 'rx="8"')
        for i in range(0, int(w), 10):
            f.line(x + i + 2, y + 7, x + i + 9, y - 7, '#9b7f45', 1.2)

    def rod(x, y, w):
        f.rect(x, y - 9, w, 18, '#d9e1e4', C_INK, 1.5)

    for col, (x, tension) in enumerate([(90, True), (400, False)]):
        rope(x, 60, 150); rod(x, 160, 150)
        for y in (60, 160):
            if tension:
                f.arrow(x - 5, y, x - 50, y, C_P); f.arrow(x + 155, y, x + 200, y, C_P)
            else:
                f.arrow(x - 50, y, x - 5, y, C_P); f.arrow(x + 200, y, x + 155, y, C_P)
        f.text(x + 75, 30, '绳受拉：平衡' if tension else '绳受压：不平衡', size=14, c=C_EDGE if tension else '#c0392b')
        f.text(x + 75, 198, '刚化后：平衡', size=14, c=C_EDGE)
    # 推理方向
    f.arrow(165, 80, 165, 140, C_EDGE, w=2, head=10); f.text(178, 115, '成立', size=13, c=C_EDGE, anchor='start')
    f.arrow(475, 140, 475, 80, '#c0392b', w=2, head=10); f.text(488, 115, '不成立', size=13, c='#c0392b', anchor='start')
    f.caption(320, 224, '变形体平衡 ⇒ 刚化后平衡；反之不一定')
    return f


@fig('rope-ball')
def _():
    f = Fig(420, 250, '柔索约束')
    f.ceiling(70, 30, 80); f.line(110, 30, 110, 112, C_INK, 3)
    f.circle(110, 145, 34); f.arrow(110, 145, 110, 225, C_P); f.sym(128, 228, 'P', c=C_P)
    f.caption(110, 246, '吊绳与小球')
    f.circle(300, 145, 34); f.arrow(300, 111, 300, 40, C_F); f.sym(330, 54, 'F', 'T', c=C_F, sub_upright=True)
    f.arrow(300, 145, 300, 225, C_P); f.sym(318, 228, 'P', c=C_P)
    f.caption(300, 246, '小球的受力图')
    return f


@fig('belt-pulleys')
def _():
    f = Fig(620, 260, '皮带对轮的拉力')
    c1, r1 = (150, 140), 50
    c2, r2 = (440, 140), 80
    # 外公切线
    d = c2[0] - c1[0]
    a = math.asin((r2 - r1) / d)  # 切线相对水平的倾角
    t1u = (c1[0] - r1 * math.sin(a), c1[1] - r1 * math.cos(a))
    t2u = (c2[0] - r2 * math.sin(a), c2[1] - r2 * math.cos(a))
    t1d = (c1[0] - r1 * math.sin(a), c1[1] + r1 * math.cos(a))
    t2d = (c2[0] - r2 * math.sin(a), c2[1] + r2 * math.cos(a))
    for (cx, cy), r in ((c1, r1), (c2, r2)):
        f.chain(cx - r - 25, cy, cx + r + 25, cy); f.chain(cx, cy - r - 25, cx, cy + r + 25)
        f.circle(cx, cy, r, '#fff', '#7a2f22', 2.5); f.circle(cx, cy, r - 8, 'none', '#7a2f22', 1.5)
        f.circle(cx, cy, 6, '#7a2f22', '#7a2f22', 1)
    f.line(*t1u, *t2u, '#7a2f22', 2); f.line(*t1d, *t2d, '#7a2f22', 2)
    ux, uy = (t2u[0] - t1u[0]), (t2u[1] - t1u[1]); L = math.hypot(ux, uy); ux, uy = ux / L, uy / L
    f.arrow(t1u[0], t1u[1], t1u[0] + ux * 85, t1u[1] + uy * 85, C_F)
    f.arrow(t2u[0], t2u[1], t2u[0] - ux * 85, t2u[1] - uy * 85, C_F)
    vx, vy = (t2d[0] - t1d[0]), (t2d[1] - t1d[1]); L = math.hypot(vx, vy); vx, vy = vx / L, vy / L
    f.arrow(t1d[0], t1d[1], t1d[0] + vx * 85, t1d[1] + vy * 85, C_F)
    f.arrow(t2d[0], t2d[1], t2d[0] - vx * 85, t2d[1] - vy * 85, C_F)
    f.sym(t1u[0] + 60, t1u[1] - 12, 'F', 'T1', c=C_F, sub_upright=True)
    f.sym(t2u[0] - 60, t2u[1] - 14, 'F', 'T1', True, c=C_F, sub_upright=True)
    f.sym(t1d[0] + 60, t1d[1] + 30, 'F', 'T2', c=C_F, sub_upright=True)
    f.sym(t2d[0] - 60, t2d[1] + 30, 'F', 'T2', True, c=C_F, sub_upright=True)
    f.moment(c1[0], c1[1], r1 + 16, 120, 200, C_P, w=2)
    return f


@fig('smooth-surface')
def _():
    f = Fig(640, 250, '光滑面约束')
    f.ground(40, 190, 120); f.circle(100, 150, 40); f.arrow(100, 70, 100, 150, C_P); f.sym(116, 80, 'P', c=C_P)
    f.pt(100, 228, 'A')
    f.circle(250, 150, 40); f.arrow(250, 70, 250, 150, C_P); f.sym(266, 80, 'P', c=C_P)
    f.arrow(250, 245, 250, 192, C_F); f.sym(282, 236, 'F', 'NA', c=C_F, sub_upright=True); f.pt(262, 206, 'A', size=16)
    f.caption(175, 30, '光滑平面')
    # 曲面
    f.path('M380 120 Q 480 230 580 120', c=C_INK, w=2.5)
    for i in range(14):
        t = i / 13
        x = (1 - t) ** 2 * 380 + 2 * (1 - t) * t * 480 + t * t * 580
        y = (1 - t) ** 2 * 120 + 2 * (1 - t) * t * 230 + t * t * 120
        f.line(x, y, x - 6, y + 9, C_INK, 1.1)
    f.circle(480, 129, 45, '#fde3c6', '#9b4a2c'); f.circle(480, 129, 3, C_INK, C_INK, 1)
    f.dash(480, 129, 480, 245)
    f.arrow(480, 240, 480, 177, C_F); f.sym(512, 236, 'F', 'N', c=C_F, sub_upright=True)
    f.caption(480, 30, '光滑曲面：沿公法线指向物体')
    return f
