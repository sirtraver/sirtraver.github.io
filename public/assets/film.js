// Project film in the hero: starts by itself without sound (browsers block sound until a gesture),
// with pause and sound buttons. It waits for the visitor with reduced motion or data saving on.
(() => {
  const hero = document.querySelector('[data-film]');
  const video = hero?.querySelector('video');
  const bar = document.querySelector('[data-film-controls]');
  if (!video || !bar) return;
  const toggle = bar.querySelector('[data-film-toggle]');
  const sound = bar.querySelector('[data-film-sound]');
  let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
  let heard = false;
  let visible = true;

  const paint = (button, on) => {
    button.dataset.state = on ? 'on' : 'off';
    button.querySelector('span').textContent = on ? button.dataset.on : button.dataset.off;
  };
  const refresh = () => { paint(toggle, !video.paused); paint(sound, !video.muted); };
  const play = async () => {
    try { await video.play(); } catch (error) {
      // Autoplay refused (e.g. low-power mode): the cover stays and the button offers to play.
      if (error.name === 'NotAllowedError') wanted = false;
    }
    refresh();
  };
  const flip = () => { wanted = video.paused; if (wanted) play(); else video.pause(); };

  video.controls = false;
  video.muted = true;
  video.loop = true;
  hero.classList.add('is-ready');
  bar.hidden = false;
  video.addEventListener('playing', () => hero.classList.add('is-started'));
  for (const type of ['play', 'pause', 'volumechange']) video.addEventListener(type, refresh);
  video.addEventListener('click', flip);
  toggle.addEventListener('click', flip);
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (video.muted) return;
    // The first time it is heard, it is heard whole.
    if (!heard) { heard = true; video.currentTime = 0; }
    wanted = true;
    play();
  });
  // Another video of the page starts: the film goes quiet.
  document.addEventListener('play', (event) => { if (event.target !== video) video.muted = true; }, true);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) video.pause(); else if (wanted && video.paused) play();
  }, { threshold: 0.2 });
  // On the first page of a visit the brand entrance covers the screen (language.js): the film loads
  // behind it and starts as it lifts.
  const covered = document.documentElement.classList.contains('intro');
  if (covered && wanted) video.preload = 'auto';
  setTimeout(() => watch.observe(hero), covered ? 1800 : 0);
  // While the buttons float over the film they keep a margin from its edges.
  const row = bar.parentElement;
  const edge = () => row.classList.toggle('is-over', hero.getBoundingClientRect().bottom > innerHeight - 70);
  for (const type of ['scroll', 'resize']) addEventListener(type, edge, { passive: true });
  edge();
  refresh();
})();
