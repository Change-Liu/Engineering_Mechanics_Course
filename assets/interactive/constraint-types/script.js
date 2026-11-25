(() => {
  'use strict';
  // 常见约束：左侧画计算简图，右侧画解除约束后的受力图（约束力用蓝色，主动力用棕色）
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const card = $('[data-card]');
  const svg = $('[data-svg]');
  const C = { ink: '#263b3a', body: '#c4e6df', edge: '#2d7b70', f: '#2b7db5', p: '#ad512c', g: '#9aa7ae' };
  function el(tag, attrs, parent = svg) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    parent.appendChild(n);
    return n;
  }
  const text = (x, y, s, attrs = {}) => { const t = el('text', { x, y, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink, ...attrs }); t.textContent = s; return t; };
  const line = (x1, y1, x2, y2, attrs = {}) => el('line', { x1, y1, x2, y2, stroke: C.ink, 'stroke-width': 2, ...attrs });
  const force = (x1, y1, x2, y2, label, lx, ly, color = C.f) => {
    line(x1, y1, x2, y2, { stroke: color, 'stroke-width': 3, 'marker-end': `url(#m-${color.slice(1)})` });
    text(lx, ly, label, { fill: color });
  };
  const hatch = (x, y, w, vertical = false) => {
    if (vertical) { line(x, y, x, y + w); for (let i = 0; i <= w; i += 10) line(x, y + i, x - 9, y + i + 9, { 'stroke-width': 1.2 }); }
    else { line(x, y, x + w, y); for (let i = 0; i <= w; i += 10) line(x + i, y, x + i - 9, y + 9, { 'stroke-width': 1.2 }); }
  };
  const beam = (x, y, w) => el('rect', { x, y: y - 6, width: w, height: 12, fill: C.body, stroke: C.edge, 'stroke-width': 2 });
  const pinSupport = (x, y) => { el('path', { d: `M${x} ${y}L${x - 16} ${y + 26}L${x + 16} ${y + 26}Z`, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }); el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }); hatch(x - 24, y + 26, 48); };
  const rollerSupport = (x, y) => { el('path', { d: `M${x} ${y}L${x - 16} ${y + 22}L${x + 16} ${y + 22}Z`, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }); el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }); [-9, 0, 9].forEach((d) => el('circle', { cx: x + d, cy: y + 27, r: 4.5, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 })); hatch(x - 24, y + 32, 48); };
  const pin = (x, y) => el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 2 });
  const panelTitles = () => { text(150, 26, '计算简图', { fill: '#64748b', 'font-size': 15 }); text(450, 26, '受力图', { fill: '#64748b', 'font-size': 15 }); line(300, 40, 300, 260, { stroke: '#e0e9e7', 'stroke-width': 1.5 }); };

  const TYPES = {
    rope: {
      n: '1', limit: '沿绳伸长方向的移动', force: '拉力 $F_\\mathrm T$，沿绳背离物体',
      note: '柔索只能受拉、不能受压，所以约束力一定是沿柔索<strong>背离</strong>物体的拉力。',
      draw() {
        hatch(110, 60, 80); line(150, 60, 150, 140); el('circle', { cx: 150, cy: 165, r: 25, fill: C.body, stroke: C.edge, 'stroke-width': 2 });
        force(150, 165, 150, 228, '$P$', 166, 222, C.p);
        el('circle', { cx: 450, cy: 165, r: 25, fill: C.body, stroke: C.edge, 'stroke-width': 2 });
        force(450, 140, 450, 72, '$F_\\mathrm T$', 474, 84); force(450, 165, 450, 228, '$P$', 466, 222, C.p);
      }
    },
    smooth: {
      n: '1', limit: '沿接触面公法线、指向支承面内部的移动', force: '压力 $F_\\mathrm N$，沿公法线指向物体',
      note: '光滑面只能受压，约束力沿接触点的<strong>公法线</strong>指向被约束物体；不能限制沿切向的运动。',
      draw() {
        el('circle', { cx: 150, cy: 150, r: 40, fill: C.body, stroke: C.edge, 'stroke-width': 2 }); hatch(90, 190, 120); text(158, 214, '$A$');
        force(150, 62, 150, 142, '$P$', 166, 76, C.p);
        el('circle', { cx: 450, cy: 150, r: 40, fill: C.body, stroke: C.edge, 'stroke-width': 2 });
        force(450, 62, 450, 142, '$P$', 466, 76, C.p); force(450, 248, 450, 194, '$F_{\\mathrm NA}$', 482, 236); text(458, 186, '$A$', { 'font-size': 14 });
      }
    },
    pin: {
      n: '2', limit: '铰中心沿任意方向的移动（不限制转动）', force: '方向未知，用两个分力 $F_{Ax}$、$F_{Ay}$ 表示',
      note: '销钉与孔的接触点随载荷改变，约束力方向事先未知，用两个正交分力表示；分力指向可先假设，算出负值说明实际方向相反。',
      draw() {
        beam(80, 120, 170); pinSupport(90, 120); text(90, 104, '$A$');
        beam(390, 120, 170); pin(400, 120); text(398, 104, '$A$');
        force(330, 120, 392, 120, '$F_{Ax}$', 350, 108); force(400, 190, 400, 128, '$F_{Ay}$', 428, 178);
      }
    },
    roller: {
      n: '1', limit: '垂直于支承面的移动', force: '垂直于支承面的 $F_A$',
      note: '活动铰支座可以沿支承面滚动，只能限制垂直于支承面方向的移动，约束力垂直于支承面。',
      draw() {
        beam(80, 120, 170); rollerSupport(90, 120); text(90, 104, '$A$');
        beam(390, 120, 170); pin(400, 120); text(398, 104, '$A$'); force(400, 190, 400, 128, '$F_A$', 424, 178);
      }
    },
    hinge: {
      n: '2', limit: '两构件在铰处的相对移动', force: '两侧互为作用与反作用：$F_{Bx},F_{By}$ 与 $F\'_{Bx},F\'_{By}$',
      note: '中间铰把两个构件连在一起。拆开后两构件在铰处的受力<strong>大小相等、方向相反</strong>，用同一字母加撇号区分。',
      draw() {
        beam(40, 120, 110); beam(150, 120, 110); pin(150, 120); text(150, 104, '$B$');
        beam(330, 110, 80); pin(410, 110); force(410, 110, 466, 110, '$F_{Bx}$', 446, 96); force(410, 110, 410, 54, '$F_{By}$', 436, 66);
        beam(480, 200, 100); pin(480, 200); force(480, 200, 424, 200, "$F'_{Bx}$", 438, 226); force(480, 200, 480, 256, "$F'_{By}$", 508, 248);
      }
    },
    link: {
      n: '1', limit: '沿两铰连线方向的移动', force: '沿两铰连线，指向未知（设为拉力）',
      note: '两端铰接、中间不受力、自重不计的构件是<strong>二力杆</strong>：两端的力沿两铰连线、等值反向，只有大小一个未知量，与杆的形状无关。',
      draw() {
        el('path', { d: 'M70 210 Q150 80 230 120', fill: 'none', stroke: C.edge, 'stroke-width': 9, 'stroke-linecap': 'round' });
        pin(70, 210); pin(230, 120); text(56, 230, '$A$'); text(246, 112, '$B$');
        el('path', { d: 'M370 210 Q450 80 530 120', fill: 'none', stroke: C.edge, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.55 });
        line(370, 210, 530, 120, { stroke: C.g, 'stroke-width': 1.2, 'stroke-dasharray': '5 5' });
        const ux = 160 / Math.hypot(160, 90), uy = -90 / Math.hypot(160, 90);
        force(370, 210, 370 - 60 * ux, 210 - 60 * uy, '$F_A$', 330, 250); force(530, 120, 530 + 60 * ux, 120 + 60 * uy, '$F_B$', 586, 96);
        pin(370, 210); pin(530, 120);
      }
    },
    fixed: {
      n: '3', limit: '所有移动和转动', force: '$F_{Ax},F_{Ay}$ 和约束力偶 $M_A$',
      note: '固定端既不允许移动也不允许转动，平面问题中有两个约束力分量和一个约束力偶，共 3 个未知量。',
      draw() {
        el('rect', { x: 66, y: 70, width: 14, height: 110, fill: '#e6ebe9', stroke: C.ink, 'stroke-width': 1.5 }); hatch(66, 70, 110, true);
        beam(80, 125, 170); text(96, 106, '$A$');
        beam(400, 125, 160); text(416, 146, '$A$');
        force(330, 125, 392, 125, '$F_{Ax}$', 346, 152); force(400, 195, 400, 133, '$F_{Ay}$', 428, 186);
        el('path', { d: 'M372 108 A30 30 0 0 1 428 108', fill: 'none', stroke: C.f, 'stroke-width': 3, 'marker-end': `url(#m-${C.f.slice(1)})` }); text(400, 70, '$M_A$', { fill: C.f });
      }
    }
  };
  let type = 'rope';
  function render() {
    svg.innerHTML = '';
    const defs = el('defs', {});
    [C.f, C.p].forEach((c) => { const m = el('marker', { id: `m-${c.slice(1)}`, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs); el('path', { d: 'M0 0L10 5L0 10Z', fill: c }, m); });
    panelTitles();
    const T = TYPES[type];
    T.draw();
    $('[data-o="n"]', card).textContent = T.n;
    $('[data-o="limit"]', card).textContent = T.limit;
    $('[data-o="force"]', card).textContent = T.force;
    $('[data-note]', card).innerHTML = T.note;
  }
  $$('[data-type]', card).forEach((b) => b.addEventListener('click', () => {
    type = b.dataset.type;
    $$('[data-type]', card).forEach((x) => x.classList.toggle('is-active', x === b));
    render();
  }));
  render();
})();
