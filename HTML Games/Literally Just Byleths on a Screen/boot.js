// Boot screen: plays automatically on page load, no click needed.
// When it finishes it fires a "boot:complete" event on document.
// The rest of the game should listen for that and take over from there.

(() => {
  const TIMING = {            // ms, measured from page load
    brandIn:       150,       // "BobTo B.E.A.T" + the two circle images
    interactiveIn: 800,       // "INTERACTIVE™"
    leave:         4200,      // start fading the boot screen out
  };

  const boot        = document.getElementById('boot');
  const brand       = document.getElementById('bootBrand');
  const interactive = document.getElementById('bootInteractive');
  const jingle      = document.getElementById('bootJingle');

  function leave() {
    // wait until the game underneath has finished loading, then fade the intro out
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
      // The browser blocked autoplay sound. The animation still runs on its own;
      // the jingle will start on the first click/key/tap if the user gives one.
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
