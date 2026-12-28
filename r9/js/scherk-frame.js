// Aria Halavati, Zachary Lihn and Luca Spolaor
(() => {
  const frame = document.getElementById('scherk-drawing');
  if (!frame) return;
  let watch;
  function fitFigure() {
    const body = frame.contentDocument?.body;
    if (!body || !body.querySelector('iframe')) return;
    watch?.disconnect();
    watch = new ResizeObserver(() => {
      const height = Math.ceil(body.getBoundingClientRect().height) + 2;
      if (height >= 200 && height < 1500) frame.style.height = height + 'px';
    });
    watch.observe(body);
  }
  frame.addEventListener('load', fitFigure);
  fitFigure();
})();
