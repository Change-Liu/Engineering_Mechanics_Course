/* 互动卡片 SVG 内的公式渲染：<text> 中写 $…$ 的部分（不用 \( \)，以免页面级 MathJax 排版误处理 SVG 文字）用 MathJax 渲染为矢量公式，其余文字保持原样。
   页面先加载 MathJax（tex-svg.js），再加载本文件；SVG 内容变化后会自动重新处理。 */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const cache = new Map();
  const ready = () => window.MathJax && typeof MathJax.tex2svg === 'function';
  function mathNode(tex) {
    if (!cache.has(tex)) cache.set(tex, MathJax.tex2svg(tex, { display: false }).querySelector('svg'));
    return cache.get(tex).cloneNode(true);
  }
  function convert(t) {
    const src = t.textContent;
    const parts = src.split('$');
    if (parts.length < 3) return;
    const size = parseFloat(getComputedStyle(t).fontSize) || 15;
    const color = t.getAttribute('fill') || getComputedStyle(t).fill || '#263b3a';
    const anchor = t.getAttribute('text-anchor') || getComputedStyle(t).textAnchor || 'start';
    const x0 = parseFloat(t.getAttribute('x')) || 0, y = parseFloat(t.getAttribute('y')) || 0;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('data-tex-src', src);
    for (const a of ['class', 'opacity', 'transform']) if (t.hasAttribute(a)) g.setAttribute(a, t.getAttribute(a));
    t.replaceWith(g);
    let x = x0;
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 0) {
        const s = t.cloneNode(false);
        for (const a of ['text-anchor', 'class', 'opacity', 'transform']) s.removeAttribute(a);
        s.setAttribute('x', x); s.setAttribute('y', y); s.setAttribute('font-size', size); s.setAttribute('text-anchor', 'start');
        s.textContent = part; g.appendChild(s);
        x += s.getComputedTextLength();
      } else {
        const m = mathNode(part), vb = m.getAttribute('viewBox').split(/\s+/).map(Number), k = size * 1.12 / 1000;
        m.setAttribute('x', x + 3); m.setAttribute('y', y + vb[1] * k);
        m.setAttribute('width', vb[2] * k); m.setAttribute('height', vb[3] * k);
        m.setAttribute('color', color); m.removeAttribute('style'); m.removeAttribute('focusable');
        g.appendChild(m); x += vb[2] * k + 6;
      }
    });
    const shift = anchor === 'middle' ? (x - x0) / 2 : anchor === 'end' ? x - x0 : 0;
    if (shift) for (const c of g.children) c.setAttribute('x', parseFloat(c.getAttribute('x')) - shift);
  }
  // SVG 之外的普通文字（读数、说明）中的 $…$：同样换成 MathJax 公式
  function convertHtml(node) {
    const parts = node.textContent.split('$');
    if (parts.length < 3 || parts.length % 2 === 0) return;
    const frag = document.createDocumentFragment();
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 0) frag.appendChild(document.createTextNode(part));
      else {
        const m = MathJax.tex2svg(part, { display: false });
        m.style.margin = '0';
        frag.appendChild(m);
      }
    });
    node.replaceWith(frag);
  }
  let queued = false;
  function run() {
    queued = false;
    if (!ready()) return;
    document.querySelectorAll('svg text').forEach(t => { if (t.textContent.includes('$')) convert(t); });
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (n.textContent.includes('$') && el && !el.closest('svg, script, style, mjx-container, textarea')) nodes.push(n);
    }
    nodes.forEach(convertHtml);
  }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  const start = () => (window.MathJax?.startup?.promise || Promise.resolve()).then(schedule);
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
