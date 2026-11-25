"""1.5 节例题与思考题插图。"""
import math
from fig import Fig, fig, polar, C_INK, C_BODY, C_EDGE, C_F, C_P, C_AUX, C_SOFT

BALL, BALL_E = '#cfe8ec', '#2b5d66'


def unit(x1, y1, x2, y2):
    L = math.hypot(x2 - x1, y2 - y1)
    return (x2 - x1) / L, (y2 - y1) / L


@fig('ex1-1')
def _():
    f = Fig(720, 230, '例 1-1 简支梁及其受力图')
    A, B = (50, 110), (270, 110)
    f.bar(A[0], A[1], B[0], B[1], 9); f.pin_support(*A)
    # 30° 斜面上的活动铰支座：支承面倾角 30°，上升向右
    f.roller_support(B[0], B[1], ang=30)
    # 支座底部点（旋转后的滚轮下方）
    a = math.radians(30)
    bx, by = B[0] + 28 * math.sin(a), B[1] + 28 * math.cos(a)
    L = 150
    f.hatch(bx - L * math.cos(a) * 0.55, by + L * math.sin(a) * 0.55, bx + L * math.cos(a) * 0.3, by - L * math.sin(a) * 0.3, side=1)
    x0, y0 = bx - L * math.cos(a) * 0.55, by + L * math.sin(a) * 0.55
    f.line(x0, y0, x0 + 150, y0, C_INK, 1.5)
    f.angle_arc(x0, y0, 40, 0, 30, '30°', 58, 14)
    f.arrow(205, 50, 165, 104, C_P); f.sym(214, 56, 'F', c=C_P)
    f.pt(A[0] - 14, A[1] - 8, 'A'); f.pt(B[0] - 4, B[1] - 14, 'B')
    f.caption(170, 222, '结构简图')
    # 受力图
    A2, B2 = (420, 120), (640, 120)
    f.bar(A2[0], A2[1], B2[0], B2[1], 9)
    f.arrow(A2[0] - 56, A2[1], A2[0] - 2, A2[1], C_F); f.sym(A2[0] - 46, A2[1] - 10, 'F', 'Ax', c=C_F)
    f.arrow(A2[0], A2[1] + 58, A2[0], A2[1] + 4, C_F); f.sym(A2[0] + 26, A2[1] + 56, 'F', 'Ay', c=C_F)
    f.arrow(575, 60, 535, 114, C_P); f.sym(584, 66, 'F', c=C_P)
    # F_B 垂直于斜面，指向梁：方向为 (−sin30, −cos30)
    ux, uy = -math.sin(a), -math.cos(a)
    f.arrow(B2[0] - ux * 62, B2[1] - uy * 62, B2[0], B2[1], C_F); f.sym(B2[0] + 38, B2[1] + 52, 'F', 'B', c=C_F)
    f.dash(B2[0], B2[1], B2[0], B2[1] + 64)
    f.angle_arc(B2[0], B2[1], 34, -90, -60, '30°', 50, 13)
    f.pt(A2[0] + 2, A2[1] - 14, 'A'); f.pt(B2[0] - 2, B2[1] - 14, 'B')
    f.caption(530, 222, '受力图')
    return f


@fig('ex1-2')
def _():
    f = Fig(660, 320, '例 1-2 碾子及其受力图')
    O, R = (180, 150), 95
    gy = O[1] + R
    hy = gy - 45  # 石块高度
    ax = O[0] - math.sqrt(R * R - (gy - hy - R) ** 2 if False else R * R - (O[1] - hy) ** 2)
    A = (ax, hy)
    f.ground(30, gy, 290)
    f.path(f'M30 {hy} L{ax} {hy} L{ax} {gy}', c=C_INK, w=2)
    f.hatch(30, hy, ax, hy)
    f.circle(O[0], O[1], R, BALL, BALL_E)
    f.chain(O[0] - R - 20, O[1], O[0] + R + 20, O[1]); f.chain(O[0], O[1] - R - 20, O[0], gy + 18)
    hx, hy2 = polar(O[0], O[1], 150, 145)
    f.add(f'<line x1="{O[0]}" y1="{O[1]}" x2="{hx:.1f}" y2="{hy2:.1f}" stroke="#b05aa0" stroke-width="9" stroke-linecap="round"/>')
    f.arrow_from(hx, hy2, 145, 40, C_P); f.sym(hx - 14, hy2 - 26, 'F', c=C_P)
    f.circle(O[0], O[1], 6, '#f2a541', C_INK, 2)
    f.arrow(O[0], O[1], O[0], O[1] + 70, C_P); f.sym(O[0] + 18, O[1] + 72, 'P', c=C_P)
    f.pt(A[0] - 14, A[1] - 8, 'A'); f.pt(O[0] + 14, gy + 20, 'B')
    f.caption(175, 312, '碾子受石块 A 阻碍')
    # 受力图
    O2 = (500, 145)
    f.circle(O2[0], O2[1], R, BALL, BALL_E)
    f.chain(O2[0] - R - 20, O2[1], O2[0] + R + 20, O2[1]); f.chain(O2[0], O2[1] - R - 20, O2[0], O2[1] + R + 10)
    f.circle(O2[0], O2[1], 3, C_INK, C_INK, 1)
    f.arrow_from(O2[0], O2[1], 145, 115, C_P); fx, fy = polar(O2[0], O2[1], 115, 145); f.sym(fx - 6, fy - 10, 'F', c=C_P)
    f.arrow(O2[0], O2[1], O2[0], O2[1] + 70, C_P); f.sym(O2[0] + 18, O2[1] + 72, 'P', c=C_P)
    Ap = (O2[0] + (A[0] - O[0]), O2[1] + (A[1] - O[1]))
    ux, uy = unit(Ap[0], Ap[1], O2[0], O2[1])
    f.dash(Ap[0], Ap[1], O2[0], O2[1])
    f.arrow(Ap[0] - ux * 62, Ap[1] - uy * 62, Ap[0], Ap[1], C_F); f.sym(Ap[0] - ux * 62 - 4, Ap[1] - uy * 62 + 26, 'F', 'NA', c=C_F, sub_upright=True)
    Bp = (O2[0], O2[1] + R)
    f.arrow(Bp[0], Bp[1] + 60, Bp[0], Bp[1], C_F); f.sym(Bp[0] + 34, Bp[1] + 52, 'F', 'NB', c=C_F, sub_upright=True)
    f.pt(Ap[0] + 14, Ap[1] - 6, 'A'); f.pt(Bp[0] + 14, Bp[1] + 18, 'B')
    f.caption(500, 312, '碾子的受力图')
    return f


@fig('ex1-3')
def _():
    f = Fig(730, 270, '例 1-3 斜面上的球与悬挂物块')
    th = math.radians(25)
    # 斜面：左下 (40,240) 向右上
    P0 = (40, 240)
    f.hatch(P0[0], P0[1], P0[0] + 200 * math.cos(th), P0[1] - 200 * math.sin(th), side=1)
    f.line(P0[0], P0[1], P0[0] + 200, P0[1], C_INK, 1.5)
    f.angle_arc(P0[0], P0[1], 46, 0, 25, 'θ', 60, 16)
    R = 44
    s = 90  # 切点到斜面起点的距离
    K = (P0[0] + s * math.cos(th), P0[1] - s * math.sin(th))
    nx, ny = -math.sin(th), -math.cos(th)  # 斜面法线（指向上方）
    O = (K[0] + nx * R, K[1] + ny * R)
    f.circle(O[0], O[1], R, BALL, BALL_E); f.circle(*O, 2.5, C_INK, C_INK, 1)
    C = (330, 50)
    f.ceiling(305, 22, 50); f.path(f'M{C[0] - 8} 22 L{C[0]} {C[1] - 6} L{C[0] + 8} 22 Z', fill='#9fd6e6', c=C_INK, w=1.2)
    rC = 12
    f.circle(C[0], C[1], rC, BALL, BALL_E); f.circle(*C, 2, C_INK, C_INK, 1)
    # 绳：球顶 E 沿平行于斜面方向到滑轮
    ux, uy = unit(O[0], O[1], C[0], C[1])
    E = (O[0] + ux * R, O[1] + uy * R)
    f.line(E[0], E[1], C[0] - 6, C[1] - 10, C_INK, 1.5)
    D = (C[0] + rC, C[1] + 60)
    f.line(C[0] + rC, C[1], C[0] + rC, 160, C_INK, 1.5)
    f.weight(C[0] + rC, 160, 46, 40)
    f.pt(O[0] - 10, O[1] + 6, 'A'); f.pt(E[0] - 4, E[1] - 12, 'E'); f.pt(K[0] + 6, K[1] + 22, 'K')
    f.pt(C[0] - 18, C[1] + 26, 'C'); f.pt(D[0] + 14, D[1] + 8, 'D'); f.pt(C[0] + rC + 36, 190, 'B')
    f.caption(190, 264, '结构')
    # 物块 B 受力图
    bx = 450
    f.weight(bx, 110, 46, 40); f.pt(bx + 36, 136, 'B')
    f.arrow(bx, 110, bx, 54, C_F); f.sym(bx + 24, 60, 'F', 'D', c=C_F)
    f.arrow(bx, 130, bx, 204, C_P); f.sym(bx + 20, 206, 'P', '2', c=C_P)
    f.caption(bx, 264, '物块 B')
    # 球 A 受力图
    O3 = (600, 140)
    f.circle(O3[0], O3[1], R, BALL, BALL_E); f.circle(*O3, 2.5, C_INK, C_INK, 1)
    f.arrow(O3[0], O3[1], O3[0], O3[1] + 74, C_P); f.sym(O3[0] - 16, O3[1] + 70, 'P', '1', c=C_P)
    E3 = (O3[0] + ux * R, O3[1] + uy * R)
    f.arrow(E3[0], E3[1], E3[0] + ux * 56, E3[1] + uy * 56, C_F); f.sym(E3[0] + ux * 56 + 4, E3[1] + uy * 56 - 8, 'F', 'E', c=C_F)
    K3 = (O3[0] - nx * R, O3[1] - ny * R)
    f.arrow(K3[0] - nx * 56, K3[1] - ny * 56, K3[0], K3[1], C_F); f.sym(K3[0] - nx * 56 + 22, K3[1] - ny * 56 + 4, 'F', 'K', c=C_F)
    f.dash(O3[0], O3[1], K3[0], K3[1])
    f.pt(O3[0] - 14, O3[1] - 8, 'A'); f.pt(E3[0] - 2, E3[1] - 12, 'E'); f.pt(K3[0] - 14, K3[1] + 4, 'K')
    f.caption(O3[0], 264, '球 A')
    return f


@fig('ex1-4')
def _():
    f = Fig(920, 370, '例 1-4 三角形构架'); f.oy = 45
    A, C, B = (60, 230), (300, 230), (180, 40)
    D = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
    f.ground(30, 254, 300)
    f.bar(*A, *B, 9); f.bar(*B, *C, 9)
    f.pin_support(*A); f.pin_support(*C); f.pin(*B, r=6)
    f.arrow(D[0] - 70, D[1], D[0] - 4, D[1], C_P); f.sym(D[0] - 60, D[1] + 24, 'F', c=C_P)
    f.pt(A[0] - 18, A[1] - 2, 'A'); f.pt(C[0] + 18, C[1] - 2, 'C'); f.pt(B[0], B[1] - 14, 'B'); f.pt(D[0] + 18, D[1] + 4, 'D')
    f.caption(180, 305, '结构')
    # BC 受力图（二力杆）
    B2, C2 = (430, 40), (550, 230)
    ux, uy = unit(*B2, *C2)
    f.bar(*B2, *C2, 9); f.pin(*B2); f.pin(*C2)
    f.arrow(B2[0] - ux * 60, B2[1] - uy * 60, B2[0], B2[1], C_F); f.sym(B2[0] - ux * 60 - 22, B2[1] - uy * 60 + 8, 'F', 'B', c=C_F)
    f.arrow(C2[0] + ux * 60, C2[1] + uy * 60, C2[0], C2[1], C_F); f.sym(C2[0] + ux * 60 + 22, C2[1] + uy * 60, 'F', 'C', c=C_F)
    f.pt(B2[0] + 18, B2[1] + 4, 'B'); f.pt(C2[0] - 18, C2[1] + 4, 'C')
    f.caption(490, 305, '杆 BC（二力杆）')
    # AB 受力图
    dx = 640; A3, B3 = (A[0] + dx, A[1]), (B[0] + dx, B[1])
    D3 = ((A3[0] + B3[0]) / 2, (A3[1] + B3[1]) / 2)
    f.bar(*A3, *B3, 9); f.pin(*A3); f.pin(*B3)
    f.arrow(D3[0] - 66, D3[1], D3[0] - 4, D3[1], C_P); f.sym(D3[0] - 56, D3[1] + 24, 'F', c=C_P)
    f.arrow(A3[0] - 56, A3[1], A3[0] - 4, A3[1], C_F); f.sym(A3[0] - 44, A3[1] - 10, 'F', 'Ax', c=C_F)
    f.arrow(A3[0], A3[1] + 50, A3[0], A3[1] + 4, C_F); f.sym(A3[0] + 26, A3[1] + 44, 'F', 'Ay', c=C_F)
    f.arrow(B3[0], B3[1], B3[0] - ux * 60, B3[1] - uy * 60, C_F); f.sym(B3[0] - ux * 60 + 4, B3[1] - uy * 60 - 10, 'F', 'B', True, c=C_F)
    f.pt(A3[0] + 16, A3[1] + 4, 'A'); f.pt(B3[0] + 16, B3[1] + 18, 'B'); f.pt(D3[0] + 18, D3[1] + 4, 'D')
    f.caption(A3[0] + 90, 305, '杆 AB')
    return f


@fig('ex1-5')
def _():
    f = Fig(980, 310, '例 1-5 人字梯')
    A, B, C = (140, 40), (60, 230), (220, 230)
    t = 0.7
    D = (A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t)
    E = (A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t)
    H = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)

    def ladder(ox, parts, labels=True):
        for p, q in parts:
            f.bar(p[0] + ox, p[1], q[0] + ox, q[1], 9)

    f.ground(30, 236, 230)
    ladder(0, [(A, B), (A, C)])
    f.line(D[0], D[1], E[0], E[1], C_INK, 2)
    f.pin(*A, r=5)
    f.arrow(H[0], H[1] - 56, H[0], H[1] - 3, C_P); f.sym(H[0] - 16, H[1] - 40, 'F', c=C_P)
    for p, s, dx, dy in ((A, 'A', 0, -12), (B, 'B', -14, 4), (C, 'C', 14, 4), (D, 'D', -16, 2), (E, 'E', 16, 2), (H, 'H', 14, 10)):
        f.pt(p[0] + dx, p[1] + dy, s, 17)
    f.caption(140, 302, '结构')
    # AB
    ox = 270
    ladder(ox, [(A, B)]); f.pin(A[0] + ox, A[1])
    a = (A[0] + ox, A[1]); b = (B[0] + ox, B[1]); d = (D[0] + ox, D[1]); h = (H[0] + ox, H[1])
    f.arrow(h[0], h[1] - 56, h[0], h[1] - 3, C_P); f.sym(h[0] - 16, h[1] - 40, 'F', c=C_P)
    f.arrow(a[0], a[1], a[0] + 46, a[1], C_F); f.sym(a[0] + 50, a[1] + 22, 'F', 'Ax', c=C_F, size=18)
    f.arrow(a[0], a[1], a[0], a[1] - 34, C_F); f.sym(a[0] - 24, a[1] - 18, 'F', 'Ay', c=C_F, size=18)
    f.arrow(d[0], d[1], d[0] + 56, d[1], C_P); f.sym(d[0] + 50, d[1] + 24, 'F', 'DE', c=C_P, size=18)
    f.arrow(b[0], b[1] + 48, b[0], b[1] + 3, C_F); f.sym(b[0] + 22, b[1] + 46, 'F', 'B', c=C_F, size=18)
    f.pt(a[0] + 6, a[1] - 10, 'A', 16); f.pt(b[0] - 14, b[1] + 4, 'B', 16); f.pt(d[0] - 14, d[1] + 2, 'D', 16); f.pt(h[0] + 14, h[1] + 10, 'H', 16)
    f.caption(a[0] - 30, 302, '梯子 AB')
    # AC
    ox = 450
    a = (A[0] + ox, A[1]); c = (C[0] + ox, C[1]); e = (E[0] + ox, E[1])
    ladder(ox, [(A, C)]); f.pin(*a)
    f.arrow(a[0], a[1], a[0] - 46, a[1], C_F); f.sym(a[0] - 52, a[1] - 8, 'F', 'Ax', True, c=C_F, size=18)
    f.arrow(a[0], a[1], a[0], a[1] + 34, C_F); f.sym(a[0] - 28, a[1] + 40, 'F', 'Ay', True, c=C_F, size=18)
    f.arrow(e[0], e[1], e[0] - 56, e[1], C_P); f.sym(e[0] - 52, e[1] - 10, 'F', 'ED', c=C_P, size=18)
    f.arrow(c[0], c[1] + 48, c[0], c[1] + 3, C_F); f.sym(c[0] + 22, c[1] + 46, 'F', 'C', c=C_F, size=18)
    f.pt(a[0] + 12, a[1] - 8, 'A', 16); f.pt(c[0] + 14, c[1] + 4, 'C', 16); f.pt(e[0] + 14, e[1] + 2, 'E', 16)
    f.caption(a[0] + 40, 302, '梯子 AC')
    # 整体
    ox = 720
    ladder(ox, [(A, B), (A, C)])
    f.line(D[0] + ox, D[1], E[0] + ox, E[1], C_INK, 2); f.pin(A[0] + ox, A[1])
    h = (H[0] + ox, H[1]); b = (B[0] + ox, B[1]); c = (C[0] + ox, C[1])
    f.arrow(h[0], h[1] - 56, h[0], h[1] - 3, C_P); f.sym(h[0] - 16, h[1] - 40, 'F', c=C_P)
    f.arrow(b[0], b[1] + 48, b[0], b[1] + 3, C_F); f.sym(b[0] + 22, b[1] + 46, 'F', 'B', c=C_F, size=18)
    f.arrow(c[0], c[1] + 48, c[0], c[1] + 3, C_F); f.sym(c[0] + 22, c[1] + 46, 'F', 'C', c=C_F, size=18)
    f.pt(b[0] - 14, b[1] + 4, 'B', 16); f.pt(c[0] + 14, c[1] - 6, 'C', 16); f.pt(A[0] + ox, A[1] - 12, 'A', 16)
    f.caption(A[0] + ox, 302, '整体（内力不画）')
    return f


@fig('ex1-6')
def _():
    f = Fig(830, 440, '例 1-6 支架与滑轮')
    Wx = 90
    A = (Wx, 50)
    lab = 150
    B = (A[0] + lab * math.sin(math.radians(60)), A[1] + lab * math.cos(math.radians(60)))
    C = (Wx, B[1] + (B[0] - Wx) / math.tan(math.radians(30)))
    f.hatch(Wx, 30, Wx, C[1] + 20, side=1)
    f.bar(*A, *B, 8, '#d9e1e4', C_INK); f.bar(*B, *C, 8, '#d9e1e4', C_INK)
    f.pin(*A, r=4); f.pin(*C, r=4)
    r = 12
    f.circle(B[0], B[1], r, BALL, BALL_E); f.pin(*B, r=3.5)
    # 绳：从滑轮顶部水平向左到绞车 D，另一端从滑轮右侧竖直挂重物
    Dc = (Wx + 30, B[1] - r - 10)
    f.line(B[0], B[1] - r, Dc[0], Dc[1] - 10, C_INK, 1.5)
    f.line(Wx, Dc[1] + 4, Dc[0], Dc[1] + 4, C_INK, 1.5)
    f.circle(Dc[0], Dc[1], 10, BALL, BALL_E); f.pin(*Dc, r=3)
    f.line(B[0] + r, B[1], B[0] + r, 200, C_INK, 1.5); f.weight(B[0] + r, 200, 30, 28)
    f.arrow(B[0] + r, 228, B[0] + r, 270, C_P); f.sym(B[0] + r + 16, 272, 'P', c=C_P)
    f.dash(Wx + 1, A[1], Wx + 1, C[1])
    f.angle_arc(A[0], A[1], 26, -90, -30, '60°', 42, 12)
    f.angle_arc(C[0], C[1], 34, 90, 60, '30°', 50, 12)
    f.pt(A[0] + 14, A[1] - 6, 'A', 17); f.pt(B[0] + 22, B[1] - 6, 'B', 17); f.pt(C[0] + 16, C[1] + 6, 'C', 17); f.pt(Dc[0] - 2, Dc[1] - 16, 'D', 17)
    f.caption(150, 432, '结构')
    # AB 二力杆（拉）
    ox = 230; a = (A[0] + ox, A[1] + 30); b = (B[0] + ox, B[1] + 30)
    ux, uy = unit(*a, *b)
    f.bar(*a, *b, 8, '#d9e1e4', C_INK); f.pin(*a, r=4); f.pin(*b, r=4)
    f.arrow(a[0], a[1], a[0] - ux * 50, a[1] - uy * 50, C_F); f.sym(a[0] - ux * 50 - 4, a[1] - uy * 50 - 8, 'F', 'AB', c=C_F, size=18)
    f.arrow(b[0], b[1], b[0] + ux * 50, b[1] + uy * 50, C_F); f.sym(b[0] + ux * 50 + 10, b[1] + uy * 50 + 20, 'F', 'BA', c=C_F, size=18)
    f.pt(a[0] + 14, a[1] + 16, 'A', 16); f.pt(b[0] - 10, b[1] + 22, 'B', 16)
    f.caption(a[0] + 60, 432, '杆 AB（受拉）')
    # BC 二力杆（压）
    ox = 340; b = (B[0] + ox, B[1]); c = (C[0] + ox, C[1])
    vx, vy = unit(*b, *c)
    f.bar(*b, *c, 8, '#d9e1e4', C_INK); f.pin(*b, r=4); f.pin(*c, r=4)
    f.arrow(b[0] - vx * 50, b[1] - vy * 50, b[0], b[1], C_F); f.sym(b[0] - vx * 50 + 26, b[1] - vy * 50 + 4, 'F', 'BC', c=C_F, size=18)
    f.arrow(c[0] + vx * 50, c[1] + vy * 50, c[0], c[1], C_F); f.sym(c[0] + vx * 50 - 26, c[1] + vy * 50, 'F', 'CB', c=C_F, size=18)
    f.pt(b[0] + 16, b[1] + 6, 'B', 16); f.pt(c[0] - 16, c[1] + 4, 'C', 16)
    f.caption((b[0] + c[0]) / 2 + 40, 432, '杆 BC（受压）')
    # 滑轮 B（含销钉）
    O = (750, 140); R = 26
    f.circle(O[0], O[1], R, BALL, BALL_E); f.pin(*O, r=4)
    f.arrow(O[0], O[1] - R, O[0] - 80, O[1] - R, C_P); f.sym(O[0] - 92, O[1] - R + 20, 'F', '1', c=C_P, size=18)
    f.arrow(O[0] + R, O[1], O[0] + R, O[1] + 80, C_P); f.sym(O[0] + R + 18, O[1] + 80, 'F', '2', c=C_P, size=18)
    f.arrow(O[0], O[1], O[0] - ux * 70, O[1] - uy * 70, C_F); f.sym(O[0] - ux * 70 - 4, O[1] - uy * 70 + 22, 'F', 'AB', True, c=C_F, size=18)
    f.arrow(O[0] + vx * 70, O[1] + vy * 70, O[0] + vx * 4, O[1] + vy * 4, C_F); f.sym(O[0] + vx * 70 - 28, O[1] + vy * 70 + 4, 'F', 'BC', True, c=C_F, size=18)
    f.pt(O[0] + 22, O[1] - 28, 'B', 16)
    f.caption(O[0], 432, '滑轮 B（含销钉）')
    return f


@fig('think-1-3')
def _():
    f = Fig(400, 300, '思考题 1-3 的结构')
    O, A, B = (50, 250), (50, 40), (330, 250)
    Cp, Dp = (50, 140), (370, 140)
    k = (Cp[1] - A[1]) / (B[1] - A[1])
    E = (A[0] + (B[0] - A[0]) * k, Cp[1])
    f.ground(20, 274, 70); f.ground(300, 274, 70)
    f.chain(20, O[1], 380, O[1])
    f.rbar(*O, *A, 16); f.rbar(*Cp, *Dp, 16)
    f.rbar(*A, *B, 30)
    ux, uy = unit(*A, *B)
    s0, s1 = 50, 260
    f.line(A[0] + ux * s0, A[1] + uy * s0, A[0] + ux * s1, A[1] + uy * s1, C_EDGE, 12)
    f.line(A[0] + ux * s0, A[1] + uy * s0, A[0] + ux * s1, A[1] + uy * s1, '#fff', 8)
    f.rbar(*Cp, *Dp, 16)
    for p in (O, A, B, Cp, E):
        f.pin(*p, r=6)
    f.path(f'M{O[0]} {O[1]}L{O[0] - 15} {O[1] + 24}L{O[0] + 15} {O[1] + 24}Z', fill='#fff', c=C_INK); f.pin(*O, r=6)
    f.path(f'M{B[0]} {B[1]}L{B[0] - 15} {B[1] + 24}L{B[0] + 15} {B[1] + 24}Z', fill='#fff', c=C_INK); f.pin(*B, r=6)
    f.arrow(Dp[0] - 6, 70, Dp[0] - 6, Cp[1] - 10, C_P); f.sym(Dp[0] + 10, 84, 'F', c=C_P)
    for p, s, dx, dy in ((A, 'A', 0, -22), (O, 'O', 20, -6), (B, 'B', 24, -6), (Cp, 'C', 18, 28), (E, 'E', -6, 32), (Dp, 'D', -16, 30)):
        f.pt(p[0] + dx, p[1] + dy, s, 18)
    return f


@fig('think-1-4')
def _():
    f = Fig(400, 330, '思考题 1-4 的结构')
    Wx = 40
    A, I, B = (70, 110), (190, 110), (300, 110)
    Cp = (190, 40)
    Dp = (190, 210)
    H = (Wx, 170)
    f.hatch(Wx, 30, Wx, 280, side=1)
    f.line(Wx, A[1], A[0], A[1], C_INK, 2)
    f.rbar(*A, *B, 12); f.rbar(*Cp, *Dp, 12); f.rbar(*Cp, *B, 12)
    R = 40
    f.circle(Dp[0], Dp[1], R, '#fff', C_EDGE, 2.5)
    f.line(Wx, Dp[1] - R, Dp[0], Dp[1] - R, C_INK, 1.5)
    f.line(Dp[0] + R, Dp[1], Dp[0] + R, 260, C_INK, 1.5); f.weight(Dp[0] + R, 260, 32, 26)
    f.arrow(Dp[0] + R, 286, Dp[0] + R, 322, C_P, head=10); f.sym(Dp[0] + R + 18, 432, 'W', c=C_P, size=18)
    for p in (A, I, B, Cp, Dp):
        f.pin(*p, r=5)
    K = (B[0] - 30, B[1] + 6)
    f.path(f'M{K[0]} {K[1]}L{K[0] - 12} {K[1] + 18}L{K[0] + 12} {K[1] + 18}Z', fill='#fff', c=C_INK)
    for d in (-6, 6):
        f.circle(K[0] + d, K[1] + 22, 4, '#fff', C_INK, 1.4)
    f.ground(K[0] - 22, K[1] + 26, 44)
    for p, s, dx, dy in ((A, 'A', 0, -14), (I, 'I', -16, -10), (B, 'B', 18, 6), (Cp, 'C', -18, -2), (Dp, 'D', 10, 32), (H, 'H', 18, 24), (K, 'K', 22, 16)):
        f.pt(p[0] + dx, p[1] + dy, s, 18)
    f.pt(Dp[0] - R - 14, Dp[1] + 22, 'E', 18)
    return f
