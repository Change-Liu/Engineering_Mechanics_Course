(() => {
  'use strict';
  // 力的合成（平行四边形、三角形法则）与分解：F1 沿水平方向，F2 与 F1 夹角 θ；分解时把合力沿 F1 方向和与之成 β 角的方向分解
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const card = $('[data-card]');
  const svg = $('[data-svg]');
  const D2R = Math.PI / 180;
  const COL = { f1: '#2d7b70', f2: '#7254bb', r: '#ad512c', g: '#9aa7ae', d: '#2b7db5' };
  let mode = 'para';
  const state = {};
  function el(tag, attrs, parent = svg) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    parent.appendChild(n);
    return n;
  }
  function text(x, y, s, attrs = {}) {
    const t = el('text', { x, y, 'font-size': 16, 'text-anchor': 'middle', ...attrs });
    t.textContent = s;
    return t;
  }
  function arrow(p, q, color, dash = '') {
    el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: color, 'stroke-width': 3, 'marker-end': `url(#a-${color.slice(1)})`, 'stroke-dasharray': dash });
  }
  // 滑块与数字框联动
  $$('[data-k]', card).forEach((r) => {
    const k = r.dataset.k, num = $(`[data-n="${k}"]`, card);
    const set = (v) => { v = Math.min(+r.max, Math.max(+r.min, Number(v) || 0)); state[k] = v; r.value = v; num.value = v; render(); };
    state[k] = +r.value; num.value = r.value;
    r.addEventListener('input', () => set(r.value));
    num.addEventListener('change', () => set(num.value));
  });
  $$('[data-mode]', card).forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('[data-mode]', card).forEach((x) => x.classList.toggle('is-active', x === b));
    render();
  }));
  const fmt = (v, d = 1) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(d);
  function render() {
    const { F1, F2, th, be } = state;
    svg.innerHTML = '';
    const defs = el('defs', {});
    Object.values(COL).forEach((c) => {
      const m = el('marker', { id: `a-${c.slice(1)}`, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
      el('path', { d: 'M0 0L10 5L0 10Z', fill: c }, m);
    });
    $$('[data-k="be"]', card).forEach((r) => r.closest('.c4-field').classList.toggle('is-hidden', mode !== 'dec'));
    const v1 = [F1, 0], v2 = [F2 * Math.cos(th * D2R), F2 * Math.sin(th * D2R)];
    const R = [v1[0] + v2[0], v1[1] + v2[1]];
    const Rm = Math.hypot(R[0], R[1]);
    const phi = Math.atan2(R[1], R[0]) / D2R;
    // 坐标换算：原点 O，y 向上；按最大尺寸缩放
    const xs = [0, v1[0], v2[0], R[0]], ys = [0, v1[1], v2[1], R[1]];
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 40);
    const s = 260 / span;
    const ox = 280 - s * (Math.max(...xs) + Math.min(...xs)) / 2, oy = 190 + s * (Math.max(...ys) + Math.min(...ys)) / 2;
    const P = (v) => [ox + s * v[0], oy - s * v[1]];
    const O = P([0, 0]);
    el('circle', { cx: O[0], cy: O[1], r: 4, fill: '#263b3a' });
    text(O[0] - 14, O[1] + 6, '$O$');
    if (mode === 'para') {
      el('line', { x1: P(v1)[0], y1: P(v1)[1], x2: P(R)[0], y2: P(R)[1], stroke: COL.g, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
      el('line', { x1: P(v2)[0], y1: P(v2)[1], x2: P(R)[0], y2: P(R)[1], stroke: COL.g, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
      arrow(O, P(v1), COL.f1); arrow(O, P(v2), COL.f2); arrow(O, P(R), COL.r);
      text(P(v1)[0] + 6, P(v1)[1] + 22, '$\\boldsymbol F_1$', { fill: COL.f1 });
      text(P(v2)[0] - 8, P(v2)[1] - 10, '$\\boldsymbol F_2$', { fill: COL.f2 });
    } else if (mode === 'tri') {
      arrow(O, P(v1), COL.f1); arrow(P(v1), P(R), COL.f2); arrow(O, P(R), COL.r);
      text(P(v1)[0] / 2 + O[0] / 2, O[1] + 24, '$\\boldsymbol F_1$', { fill: COL.f1 });
      text((P(v1)[0] + P(R)[0]) / 2 + 18, (P(v1)[1] + P(R)[1]) / 2, '$\\boldsymbol F_2$', { fill: COL.f2 });
    } else {
      // 把 F_R 沿 ξ（F1 方向）和 η（与 ξ 成 β 角）分解：F_R = a ξ̂ + b η̂
      const e = [Math.cos(be * D2R), Math.sin(be * D2R)];
      const b = R[1] / e[1], a = R[0] - b * e[0];
      const A = [a, 0], B = [b * e[0], b * e[1]];
      el('line', { x1: P([-span, 0])[0], y1: O[1], x2: P([span, 0])[0], y2: O[1], stroke: COL.g, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      const far = P([e[0] * span * 1.2, e[1] * span * 1.2]);
      el('line', { x1: O[0], y1: O[1], x2: far[0], y2: far[1], stroke: COL.g, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      el('line', { x1: P(A)[0], y1: P(A)[1], x2: P(R)[0], y2: P(R)[1], stroke: COL.g, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
      el('line', { x1: P(B)[0], y1: P(B)[1], x2: P(R)[0], y2: P(R)[1], stroke: COL.g, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
      arrow(O, P(A), COL.d); arrow(O, P(B), COL.d); arrow(O, P(R), COL.r);
      text(P(A)[0], O[1] + 24, '$\\boldsymbol F_\\xi$', { fill: COL.d });
      text(P(B)[0] - 14, P(B)[1] - 8, '$\\boldsymbol F_\\eta$', { fill: COL.d });
      state.dec = [a, b];
    }
    text(P(R)[0] + 14, P(R)[1] - 10, '$\\boldsymbol F_\\mathrm R$', { fill: COL.r });
    const law = Math.sqrt(Math.max(0, F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(th * D2R)));
    $('[data-o="R"]', card).textContent = `${fmt(Rm)} N`;
    $('[data-o="phi"]', card).textContent = `${fmt(phi)}°`;
    $('[data-o="chk"]', card).textContent = `${fmt(law)} N`;
    const note = $('[data-note]', card);
    if (mode === 'para') note.textContent = th === 0 ? '两力同向（$\\theta=0$）：合力最大，等于两力之和。' : th === 180 ? '两力反向（$\\theta=180^\\circ$）：合力等于两力之差，方向同较大的力。' : '合力是以两力为邻边的平行四边形的对角线；夹角越大，合力越小。';
    else if (mode === 'tri') note.textContent = '三角形法则：把 $\\boldsymbol F_2$ 平移到 $\\boldsymbol F_1$ 的末端，从 $\\boldsymbol F_1$ 起点指向 $\\boldsymbol F_2$ 终点的矢量就是合力。它只给出合力的大小和方向，合力仍作用在原汇交点 $O$。';
    else note.textContent = `沿 $\\xi$、$\\eta$ 两个方向分解：$F_\\xi=${fmt(state.dec[0])}$ N，$F_\\eta=${fmt(state.dec[1])}$ N。改变 $\\beta$，同一个合力会分解出不同的分力——分解不唯一，需要先指定方向。`;
  }
  render();
})();
