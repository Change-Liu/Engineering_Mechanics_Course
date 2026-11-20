(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CourseGraph = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const labels = { derive: "推导", basis: "基础", analogy: "类比", context: "联系", contains: "包含" };
  const priority = { derive: 0, basis: 1, analogy: 2, context: 3, contains: 4 };

  function relatedEdges(data, id) {
    return data.relations.filter(edge => edge.source === id || edge.target === id)
      .sort((a, b) => priority[a.type] - priority[b.type]);
  }

  function resolveNode(data, id, pathname) {
    const page = pathname.split('/').pop() || 'index.html';
    return data.nodes.find(node => node.id === id) || data.nodes.find(node => node.href === `${page}#${id}`);
  }

  function mount(container, data) {
    const card = container.closest('.knowledge-graph-card');
    const header = card.querySelector('.knowledge-graph-header');
    const reset = card.querySelector('[data-knowledge-graph-reset]');
    const byId = new Map(data.nodes.map(node => [node.id, node]));
    const select = document.createElement('select');
    select.className = 'graph-topic-select';
    select.setAttribute('aria-label', '知识图谱知识点');
    for (const chapter of new Set(data.nodes.map(node => node.chapter))) {
      const group = document.createElement('optgroup');
      group.label = chapter;
      data.nodes.filter(node => node.chapter === chapter).forEach(node => {
        const option = document.createElement('option');
        option.value = node.id;
        option.textContent = node.full;
        group.append(option);
      });
      select.append(group);
    }
    container.before(select);
    const pager = document.createElement('div');
    pager.className = 'graph-relation-pager';
    pager.innerHTML = '<button type="button" aria-label="上一组关联" title="上一组关联">‹</button><output aria-live="polite"></output><button type="button" aria-label="下一组关联" title="下一组关联">›</button>';
    header.insertBefore(pager, reset);
    const [previous, next] = pager.querySelectorAll('button');
    const counter = pager.querySelector('output');
    reset.textContent = '↺';
    reset.title = '恢复当前小节的知识关系';
    let current = data.nodes.find(node => node.hub && node.href.split('#')[0] === (location.pathname.split('/').pop() || 'index.html'))?.id || data.nodes[0].id;
    let active = current;
    let page = 0;
    let zoom = 1;
    let tx = 0;
    let ty = 0;
    let drag = null;
    let width = 280;
    let height = 180;
    const svgNS = 'http://www.w3.org/2000/svg';
    const element = (tag, attrs = {}, text) => {
      const node = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const svg = element('svg', { class: 'compact-knowledge-svg', role: 'group', 'aria-label': '知识点及其直接关联' });
    const viewport = element('g', { class: 'compact-graph-viewport' });
    svg.append(viewport);
    container.replaceChildren(svg);

    function transform() { viewport.setAttribute('transform', `translate(${tx} ${ty}) scale(${zoom})`); }
    function restoreTransform() { zoom = 1; tx = ty = 0; transform(); }
    function navigate(node) {
      const url = new URL(node.href, location.href);
      if (url.pathname !== location.pathname && !(location.pathname.endsWith('/') && url.pathname === `${location.pathname}index.html`)) {
        location.href = url.href;
        return;
      }
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      history.pushState(null, '', url.hash);
    }
    function selectNode(id) { current = id; page = 0; restoreTransform(); render(); }
    function drawNode(node, point, focused) {
      const group = element('a', { href: node.href, class: `compact-graph-node${focused ? ' is-current' : ''}`, 'data-node-id': node.id, 'aria-label': node.full, tabindex: '0' });
      group.append(element('circle', { cx: point.x, cy: point.y, r: focused ? 28 : 24 }));
      const text = element('text', { x: point.x, y: point.y, 'text-anchor': 'middle' });
      const lines = Array.isArray(node.short) ? node.short : [node.short];
      lines.forEach((line, index) => text.append(element('tspan', { x: point.x, dy: index ? 14 : lines.length > 1 ? -3 : 4 }, line)));
      group.append(text, element('title', {}, node.full));
      const activate = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        selectNode(node.id);
        navigate(node);
      };
      group.addEventListener('click', activate);
      group.addEventListener('keydown', event => { if (event.key === ' ' || event.key === 'Enter') activate(event); });
      return group;
    }
    function render() {
      const rect = container.getBoundingClientRect();
      width = Math.max(rect.width, 200);
      height = Math.max(rect.height, 100);
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      viewport.replaceChildren();
      const edges = relatedEdges(data, current);
      const pages = Math.max(1, Math.ceil(edges.length / 4));
      page = Math.min(page, pages - 1);
      counter.textContent = `${page + 1}/${pages}`;
      previous.disabled = page === 0;
      next.disabled = page === pages - 1;
      select.value = current;
      const center = { x: width / 2, y: height / 2 };
      const positions = [
        { x: 36, y: height * .25 }, { x: width - 36, y: height * .25 },
        { x: 36, y: height * .75 }, { x: width - 36, y: height * .75 }
      ];
      const neighbors = [];
      edges.slice(page * 4, page * 4 + 4).forEach((edge, index) => {
        const id = edge.source === current ? edge.target : edge.source;
        const node = byId.get(id);
        const point = positions[index];
        const from = edge.source === current ? center : point;
        const to = edge.source === current ? point : center;
        const length = Math.hypot(to.x - from.x, to.y - from.y);
        const dx = (to.x - from.x) / length, dy = (to.y - from.y) / length;
        const x1 = from.x + dx * 29, y1 = from.y + dy * 29;
        const x2 = to.x - dx * 29, y2 = to.y - dy * 29;
        const line = element('g', { class: `compact-graph-edge is-${edge.type}`, 'data-source': edge.source, 'data-target': edge.target });
        line.append(element('line', { x1, y1, x2, y2 }));
        if (edge.type !== 'analogy' && edge.type !== 'context') line.append(element('path', { d: `M${x2 - dx * 5 - dy * 3},${y2 - dy * 5 + dx * 3}L${x2},${y2}L${x2 - dx * 5 + dy * 3},${y2 - dy * 5 - dx * 3}`, fill: 'none' }));
        line.append(element('text', { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 8, 'text-anchor': 'middle' }, labels[edge.type]));
        line.append(element('title', {}, `${byId.get(edge.source).full} → ${byId.get(edge.target).full}：${edge.label}`));
        viewport.append(line);
        neighbors.push(drawNode(node, point, false));
      });
      viewport.append(...neighbors, drawNode(byId.get(current), center, true));
      transform();
    }
    select.addEventListener('change', () => selectNode(select.value));
    previous.addEventListener('click', () => { page--; restoreTransform(); render(); });
    next.addEventListener('click', () => { page++; restoreTransform(); render(); });
    reset.addEventListener('click', () => selectNode(active));
    svg.addEventListener('wheel', event => {
      event.preventDefault();
      const rect = svg.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      const nextZoom = Math.max(.8, Math.min(2.5, zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1)));
      tx = x - (x - tx) * nextZoom / zoom;
      ty = y - (y - ty) * nextZoom / zoom;
      zoom = nextZoom;
      transform();
    }, { passive: false });
    svg.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('.compact-graph-node')) return;
      drag = { x: event.clientX, y: event.clientY, tx, ty };
      svg.setPointerCapture(event.pointerId);
    });
    svg.addEventListener('pointermove', event => {
      if (!drag) return;
      tx = drag.tx + event.clientX - drag.x;
      ty = drag.ty + event.clientY - drag.y;
      transform();
    });
    const stopDrag = () => { drag = null; };
    svg.addEventListener('pointerup', stopDrag);
    svg.addEventListener('pointercancel', stopDrag);
    new ResizeObserver(() => { restoreTransform(); render(); }).observe(container);
    render();
    return { setActive(id) {
      const node = resolveNode(data, id, location.pathname);
      if (!node || node.id === active) return;
      active = node.id;
      selectNode(active);
    } };
  }
  return { mount, relatedEdges, resolveNode };
});
