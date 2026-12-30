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

  // if autoplay is blocked, the first tap or key press starts the jingle
  const playJingle = () => jingle.play().catch(() => {});

  // nothing reaches the game while the intro is up, so a tap or space can't start a run behind it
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
