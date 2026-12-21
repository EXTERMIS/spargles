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

  function playJingle() {
    jingle.play().catch(() => {
      const unlock = () => {
        removeEventListener('pointerdown', unlock);
        removeEventListener('keydown', unlock);
        jingle.play().catch(() => {});
      };
      addEventListener('pointerdown', unlock);
      addEventListener('keydown', unlock);
    });
  }

  function start() {
    playJingle();
    setTimeout(() => brand.classList.add('is-visible'),       TIMING.brandIn);
    setTimeout(() => interactive.classList.add('is-visible'), TIMING.interactiveIn);
    setTimeout(leave,                                         TIMING.leave);
  }

  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
