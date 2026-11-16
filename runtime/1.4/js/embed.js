(() => {
  "use strict";
  const frames = [...document.querySelectorAll('iframe[data-interactive-card]')];
  window.addEventListener('message', event => {
    if (event.data?.type !== 'course-interactive-height') return;
    const frame = frames.find(item => item.contentWindow === event.source);
    if (!frame || event.origin !== new URL(frame.src, location.href).origin) return;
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
