(() => {
  "use strict";
  const frames = [...document.querySelectorAll('iframe[data-interactive-card]')];
  window.addEventListener('message', event => {
    if (event.data?.type !== 'course-interactive-height') return;
    const frame = frames.find(item => item.contentWindow === event.source);
    // 公开网站的卡片带 CSP sandbox，消息来源为 "null"；以 event.source 对应到本页的卡片框为准
    if (!frame || (event.origin !== 'null' && event.origin !== new URL(frame.src, location.href).origin)) return;
    const height = Number(event.data.height);
    if (Number.isFinite(height) && height >= 150 && height <= 2000) {
      frame.style.height = Math.ceil(height) + 'px';
    }
  });
  frames.forEach(frame => {
    const measure = () => frame.contentWindow?.postMessage({ type: 'course-interactive-measure' }, '*');
    frame.addEventListener('load', measure);
    measure();
  });
})();
