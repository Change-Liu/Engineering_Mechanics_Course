"""1.4–1.5 节插图：约束、受力分析步骤与思考题 1-2。"""
import math
from fig import Fig, fig, polar, C_INK, C_BODY, C_EDGE, C_F, C_P, C_AUX, C_SOFT

ORANGE, ORANGE_E = '#f6c7a6', '#b4562c'
GREEN, GREEN_E = '#c8edc4', '#3c8a3a'


@fig('pin-support')
def _():
    f = Fig(700, 250, '固定铰链支座：构造、计算简图与受力图')
    # 构造（分解）
    f.ground(20, 200, 190)
    f.path('M40 200 L40 185 L190 185 L190 200 Z', fill=ORANGE, c=ORANGE_E)
    f.path('M85 185 L85 120 A30 30 0 0 1 145 120 L145 185 Z', fill=ORANGE, c=ORANGE_E)
    f.circle(115, 120, 11, '#fff', ORANGE_E)
    f.path('M150 40 L210 40 L210 64 L150 64 A12 12 0 0 1 150 40 Z', fill=ORANGE, c=ORANGE_E)
    f.circle(150, 52, 22, ORANGE, ORANGE_E); f.circle(150, 52, 11, '#fff', ORANGE_E)
    f.circle(70, 70, 10, GREEN, GREEN_E)
    f.dash(70, 70, 115, 120, GREEN_E, 1.2, '4 4'); f.dash(70, 70, 150, 52, GREEN_E, 1.2, '4 4')
    f.text(70, 50, '销钉', size=13, c=GREEN_E); f.text(196, 30, '物体', size=13, c=ORANGE_E)
    f.text(170, 150, '支座', size=13, c=ORANGE_E, anchor='start')
    f.caption(115, 240, '构造：支座、销钉、物体')
    # 计算简图
    f.bar(300, 120, 440, 120, 10); f.pin_support(300, 120); f.pt(286, 108, 'A')
    f.caption(360, 240, '计算简图')
    # 受力图
    f.bar(540, 120, 680, 120, 10); f.pin(540, 120)
    f.arrow(480, 120, 534, 120, C_F); f.sym(492, 110, 'F', 'Ax', c=C_F)
    f.arrow(540, 182, 540, 126, C_F); f.sym(566, 176, 'F', 'Ay', c=C_F)
    f.add('<g opacity="0.55">'); f.arrow(490, 170, 536, 124, C_P, w=2); f.add('</g>')
    f.sym(486, 196, 'F', 'A', c=C_P, size=17)
    f.caption(590, 240, '受力图：方向未知，用两个分力表示')
    return f


@fig('middle-hinge')
def _():
    f = Fig(700, 200, '中间铰链')
    f.bar(40, 70, 180, 70, 10); f.bar(180, 70, 300, 70, 10); f.pin(180, 70)
    f.pt(40, 100, 'A'); f.pt(180, 52, 'B'); f.pt(300, 100, 'C')
    f.caption(170, 130, '构件 AB、BC 在 B 处铰接')
    f.bar(330, 100, 440, 100, 10); f.pin(440, 100)
    f.arrow(440, 100, 488, 100, C_F); f.sym(490, 122, 'F', 'Bx', c=C_F)
    f.arrow(440, 100, 440, 52, C_F); f.sym(466, 58, 'F', 'By', c=C_F)
    f.pt(330, 128, 'A'); f.pt(426, 126, 'B')
    f.bar(590, 100, 680, 100, 10); f.pin(590, 100)
    f.arrow(590, 100, 542, 100, C_F); f.sym(540, 86, 'F', 'Bx', True, c=C_F)
    f.arrow(590, 100, 590, 148, C_F); f.sym(618, 146, 'F', 'By', True, c=C_F)
    f.pt(602, 82, 'B'); f.pt(680, 82, 'C')
    f.caption(510, 194, '拆开后：两侧的力互为作用与反作用')
    return f


@fig('bearings')
def _():
    f = Fig(620, 260, '向心轴承与止推轴承的约束力')
    # 向心轴承：轴沿 x
    O = (110, 150)
    f.arrow(O[0], O[1], 270, O[1], C_INK, w=1.3, head=9); f.pt(280, 156, 'x', 17)
    f.arrow(O[0], O[1], O[0], 40, C_INK, w=1.3, head=9); f.pt(O[0] + 12, 42, 'y', 17)
    f.arrow(O[0], O[1], 50, 210, C_INK, w=1.3, head=9); f.pt(42, 210, 'z', 17)
    f.bar(O[0], O[1], 220, O[1], 16, '#c9a77a', '#6d4d27')
    f.circle(O[0], O[1], 8, '#c9a77a', '#6d4d27')
    f.arrow(O[0], O[1] + 1, O[0], 80, C_F); f.sym(O[0] - 26, 98, 'F', 'Ay', c=C_F)
    f.arrow(O[0], O[1], 66, 194, C_F); f.sym(98, 214, 'F', 'Az', c=C_F)
    f.pt(O[0] + 14, O[1] + 22, 'A', 17)
    f.caption(150, 250, '向心轴承：2 个分力')
    # 止推轴承：轴沿 z
    O = (450, 170)
    f.arrow(O[0], O[1], O[0], 40, C_INK, w=1.3, head=9); f.pt(O[0] + 12, 42, 'z', 17)
    f.arrow(O[0], O[1], 600, O[1], C_INK, w=1.3, head=9); f.pt(606, 176, 'y', 17)
    f.arrow(O[0], O[1], 390, 230, C_INK, w=1.3, head=9); f.pt(382, 230, 'x', 17)
    f.bar(O[0], O[1], O[0], 70, 16, '#c9a77a', '#6d4d27')
    f.arrow(O[0], O[1], O[0] + 64, O[1], C_F); f.sym(O[0] + 62, O[1] - 12, 'F', 'Ay', c=C_F)
    f.arrow(O[0], O[1], O[0] - 40, O[1] + 40, C_F); f.sym(O[0] - 62, O[1] + 34, 'F', 'Ax', c=C_F)
    f.arrow(O[0], O[1] + 62, O[0], O[1] + 2, C_F); f.sym(O[0] + 28, O[1] + 58, 'F', 'Az', c=C_F)
    f.pt(O[0] - 16, O[1] - 8, 'A', 17)
    f.caption(480, 250, '止推轴承：3 个分力')
    return f


@fig('fixed-end')
def _():
    f = Fig(620, 190, '固定端约束')
    f.rect(46, 40, 16, 120, C_SOFT, C_INK, 1.5); f.hatch(46, 40, 46, 160, side=1)
    f.bar(62, 100, 260, 100, 18); f.pt(80, 82, 'A')
    f.caption(150, 182, '计算简图')
    f.bar(400, 100, 590, 100, 18); f.pt(412, 80, 'A')
    f.arrow(330, 100, 394, 100, C_F); f.sym(338, 128, 'F', 'Ax', c=C_F)
    f.arrow(400, 162, 400, 104, C_F); f.sym(426, 160, 'F', 'Ay', c=C_F)
    f.moment(400, 100, 38, 210, 120, C_F)
    f.sym(354, 52, 'M', 'A', c=C_F)
    f.caption(470, 182, '受力图：两个分力 + 约束力偶')
    return f


@fig('think-1-2')
def _():
    f = Fig(660, 300, '思考题 1-2 的两个结构')
    # (a)
    f.rect(26, 40, 16, 190, C_SOFT, C_INK, 1.5); f.hatch(26, 40, 26, 230, side=1)
    A, C, B, D = (50, 80), (150, 80), (250, 80), (50, 180)
    f.bar(A[0], A[1], B[0] + 4, B[1], 14, '#e3c19b', '#7a4b1f')
    f.path(f'M{D[0]} {D[1]} Q 140 175 {C[0]} {C[1]}', c='#2f6fa3', w=12); f.path(f'M{D[0]} {D[1]} Q 140 175 {C[0]} {C[1]}', c='#b8daf2', w=8)
    for p in (A, C, D):
        f.pin(*p, r=6)
    f.line(B[0], B[1], B[0], 170, C_INK, 1.5); f.weight(B[0], 170, 46, 30)
    f.arrow(B[0], 200, B[0], 262, C_P); f.sym(B[0] + 20, 262, 'P', c=C_P)
    f.pt(60, 64, 'A'); f.pt(150, 62, 'C'); f.pt(244, 62, 'B'); f.pt(66, 206, 'D')
    f.text(140, 292, '(a)', size=15, font="'Times New Roman',serif")
    # (b)
    W = 620
    f.hatch(W, 30, W, 230, side=-1)
    Ax, Ay = W - 6, 40
    B = (W - 6, 175); C = (370, 175); D = (round(Ax - 135 / math.tan(math.radians(60))), 175)
    # 斜杆从 A 到 D，与水平杆夹 60°
    f.bar(Ax, Ay, D[0], D[1], 10, '#f5ea84', '#9a8a12')
    f.bar(C[0], C[1], B[0], B[1], 10, '#f5ea84', '#9a8a12')
    f.circle(C[0], C[1], 30, '#cfc2f3', '#5b45a5')
    E = (D[0] + 30 / math.tan(math.radians(60)), C[1] - 30)
    f.line(C[0], C[1] - 30, E[0], E[1], C_INK, 1.5)  # 绳到 E
    f.line(C[0] - 30, C[1], C[0] - 30, 240, C_INK, 1.5); f.weight(C[0] - 30, 240, 26, 26)
    f.arrow(C[0] - 30, 266, C[0] - 30, 296, C_P, head=9); f.sym(C[0] - 12, 296, 'P', c=C_P, size=17)
    for p in ((Ax, Ay), B, C, D, E):
        f.pin(*p, r=4.5)
    f.pt(W - 22, 38, 'A', 17); f.pt(W - 22, 200, 'B', 17); f.pt(C[0] + 2, C[1] + 26, 'C', 17)
    f.pt(D[0] - 4, D[1] + 24, 'D', 17); f.pt(E[0] - 12, E[1] - 8, 'E', 17)
    f.angle_arc(D[0], D[1], 22, 0, 60, '60°', 40, 13)
    f.text(495, 292, '(b)', size=15, font="'Times New Roman',serif")
    return f


@fig('fbd-steps')
def _():
    f = Fig(720, 250, '结构、隔离体与受力图')
    # 直角三角形 B(左上)-A(右上)-C(左下)，圆柱为内切圆
    Bp, Ap, Cp = (60, 50), (250, 50), (60, 190)
    a, b = Ap[0] - Bp[0], Cp[1] - Bp[1]
    c = math.hypot(a, b); r = (a + b - c) / 2
    O = (Bp[0] + r, Bp[1] + r)
    f.bar(Bp[0], Bp[1], Ap[0], Ap[1], 8, '#d9e1e4', C_INK); f.bar(Bp[0], Bp[1], Cp[0], Cp[1], 8, '#d9e1e4', C_INK)
    f.line(Cp[0], Cp[1], Ap[0], Ap[1], C_INK, 2.5)
    f.ground(30, 196, 250)
    # 斜面支撑（填实的三角楔）
    f.path(f'M{Cp[0]} {Cp[1]}L{Ap[0]} {Ap[1]}L{Ap[0]} {Cp[1]}Z', fill='#eef2f1', c=C_INK, w=1.5)
    f.line(Cp[0] - 4, 196, 280, 196, C_INK, 2)
    f.pin(*Ap, r=5)
    f.circle(O[0], O[1], r - 4, '#f5ea84', '#9a8a12')
    f.circle(O[0], O[1], 2.5, C_INK, C_INK, 1)
    # 切点
    Dp = (Bp[0] + 4, O[1]); Ep = (O[0], Bp[1] + 4)
    ux, uy = (Ap[0] - Cp[0]) / c, (Ap[1] - Cp[1]) / c
    nx, ny = -uy, ux  # 指向左上
    Fp = (O[0] - nx * (r - 4) * -1, O[1] - ny * (r - 4) * -1)
    Fp = (O[0] + uy * (r - 4) * -1 * -1, O[1])  # placeholder overwritten below
    # 斜边的单位法线指向圆心（左下 -> 右上斜边，圆心在其左侧）
    nxx, nyy = (Ap[1] - Cp[1]) / c, -(Ap[0] - Cp[0]) / c  # 旋转 -90°
    if (O[0] - Cp[0]) * nxx + (O[1] - Cp[1]) * nyy < 0:
        nxx, nyy = -nxx, -nyy
    Fp = (O[0] - nxx * (r - 4), O[1] - nyy * (r - 4))
    f.pt(Bp[0] - 14, Bp[1] - 6, 'B', 16); f.pt(Ap[0] + 4, Ap[1] - 10, 'A', 16); f.pt(Cp[0] - 14, Cp[1] + 2, 'C', 16)
    f.pt(Dp[0] - 16, Dp[1] + 4, 'D', 15); f.pt(Ep[0], Ep[1] - 12, 'E', 15); f.pt(Fp[0] + 12, Fp[1] + 12, 'F', 15)
    f.pt(O[0] + 10, O[1] - 6, 'O', 15)
    f.caption(150, 238, '折杆 ABC 与圆柱 O 组成的结构')
    f.text(300, 128, '→', size=26, c=C_AUX)
    # 隔离体
    O2 = (390, 120)
    f.circle(O2[0], O2[1], r - 4, '#f5ea84', '#9a8a12'); f.circle(*O2, 2.5, C_INK, C_INK, 1); f.pt(O2[0] + 10, O2[1] - 6, 'O', 15)
    f.caption(390, 238, '隔离体')
    f.text(470, 128, '→', size=26, c=C_AUX)
    # 受力图
    O3 = (590, 120); R = r - 4
    f.circle(O3[0], O3[1], R, '#f5ea84', '#9a8a12'); f.circle(*O3, 2.5, C_INK, C_INK, 1)
    f.arrow(O3[0], O3[1], O3[0], O3[1] + 70, C_P); f.sym(O3[0] + 14, O3[1] + 86, 'P', '1', c=C_P, size=18)
    f.arrow(O3[0] - R - 46, O3[1], O3[0] - R, O3[1], C_F); f.sym(O3[0] - R - 40, O3[1] - 10, 'F', 'ND', c=C_F, size=18, sub_upright=True)
    f.arrow(O3[0], O3[1] - R - 46, O3[0], O3[1] - R, C_F); f.sym(O3[0] + 32, O3[1] - R - 28, 'F', 'NE', c=C_F, size=18, sub_upright=True)
    tx, ty = O3[0] - nxx * R, O3[1] - nyy * R
    f.arrow(tx - nxx * 46, ty - nyy * 46, tx, ty, C_F); f.sym(tx - nxx * 46 + 26, ty - nyy * 46 + 6, 'F', 'NF', c=C_F, size=18, sub_upright=True)
    f.caption(590, 238, '受力图')
    return f
