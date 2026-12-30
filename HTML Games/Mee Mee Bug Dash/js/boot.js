
(() => {
  const TIMING = {
    brandIn:       150,
    interactiveIn: 800,
    leave:         4200,
  };

  const boot        = document.getElementById('boot');
  const brand       = document.getElementById('bootBrand');
  const interactive = document.getElementById('bootInteractive');
  const jingle      = document.getElementById('bootJingle');

  function leave() {
    Promise.resolve(window.gameReady).catch(() => {}).then(fadeOut);
  }

  function fadeOut() {
    boot.classList.add('is-leaving');
    boot.addEventListener('transitionend', () => {
      boot.remove();
      document.dispatchEvent(new CustomEvent('boot:complete'));
    }, { once: true });
  }

  const playJingle = () => jingle.play().catch(() => {});

  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchend', 'keydown', 'keyup', 'wheel']) {
    addEventListener(type, (e) => {
      if (!boot.isConnected) return;
      e.stopImmediatePropagation();
      if ((type === 'pointerdown' || type === 'keydown') && jingle.paused && !jingle.ended) playJingle();
    }, true);
  }

  function start() {
    playJingle();
    setTimeout(() => brand.classList.add('is-visible'),       TIMING.brandIn);
    setTimeout(() => interactive.classList.add('is-visible'), TIMING.interactiveIn);
    setTimeout(leave,                                         TIMING.leave);
  }

  window.addEventListener('load', start);
})();
