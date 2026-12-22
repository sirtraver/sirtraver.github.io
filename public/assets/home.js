// Home gallery: advances by itself until the visitor takes over (scroll, dots, focus or pause). The film of the slide in
// view plays without sound: a project film runs to its end; loops and pictures stay a few seconds. The bar under the
// gallery shows how much is left. With reduced motion nothing moves on its own.
(() => {
  const gallery = document.querySelector('[data-gallery]');
  if (!gallery) return;
  const track = gallery.querySelector('.gallery-track');
  const slides = [...gallery.querySelectorAll('[data-slide]')];
  const dots = [...gallery.querySelectorAll('.gallery-dots button')];
  const pause = gallery.querySelector('.gallery-pause');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = window.matchMedia('(max-width: 700px)').matches;
  const saving = navigator.connection?.saveData === true;
  const LOOP = 9;
  const PICTURE = 5.5;
  let at = -1;
  let playing = !still;
  let seen = true;
  let held = false; // a finger on the gallery
  let covered = false; // a project is open over the page
  let clock = 0; // seconds on the current slide

  const films = slides.map((slide) => {
    const film = slide.querySelector('video');
    const source = film && (phone ? film.dataset.upright : window.devicePixelRatio > 1 ? film.dataset.src : film.dataset.light);
    if (!source || saving) return null;
    const whole = film.dataset.whole === 'all' || (film.dataset.whole === 'wide' && !phone);
    film.loop = !whole;
    film.addEventListener('playing', () => film.classList.add('is-playing'));
    return { film, source, whole };
  });
  const centre = (slide) => slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
  const nearest = () => slides.reduce((best, slide, i) => (Math.abs(centre(slide) - track.scrollLeft) < Math.abs(centre(slides[best]) - track.scrollLeft) ? i : best), 0);
  const go = (i) => track.scrollTo({ left: centre(slides[(i + slides.length) % slides.length]), behavior: still ? 'auto' : 'smooth' });
  const sync = () => films.forEach((item, i) => {
    if (!item) return;
    if (i === at && playing && seen && !covered) {
      if (!item.film.src) item.film.src = item.source;
      item.film.play().catch(() => {});
    } else item.film.pause();
  });
  const show = (i) => {
    if (i === at) return;
    // The slide that leaves goes back to its picture, and its film to the start.
    const left = films[at]?.film;
    if (left) { left.pause(); left.classList.remove('is-playing'); if (left.src) left.currentTime = 0; }
    at = i;
    clock = 0;
    slides.forEach((slide, n) => slide.classList.toggle('is-on', n === i));
    dots.forEach((dot, n) => (n === i ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    sync();
  };
  const set = (value) => { playing = value; pause.textContent = playing ? pause.dataset.pause : pause.dataset.resume; sync(); };

  let last = 0;
  let turning = -1;
  const tick = (now) => {
    if (!gallery.isConnected) return;
    const step = Math.min((now - last) / 1000, 0.25);
    last = now;
    const item = films[at];
    const running = playing && seen && !held && !covered;
    // A film that cannot start (low-power mode, no connection) leaves its picture and the usual seconds.
    const started = item?.whole && item.film.currentTime > 0 && item.film.duration;
    if (running) clock += step;
    const part = started ? item.film.currentTime / item.film.duration : clock / (item ? LOOP : PICTURE);
    dots[at].firstElementChild.style.setProperty('--part', still ? 1 : Math.min(part, 1).toFixed(3));
    if (running && turning !== at && (started ? item.film.ended : part >= 1)) { turning = at; go(at + 1); }
    if (turning !== at) turning = -1;
    requestAnimationFrame(tick);
  };

  document.addEventListener('sirtraver:sheet', (event) => { covered = event.detail; sync(); });
  let frame = 0;
  track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; show(nearest()); }); }, { passive: true });
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  pause.addEventListener('click', () => set(!playing));
  track.addEventListener('pointerdown', () => { held = true; });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { held = false; });
  track.addEventListener('focusin', (event) => { if (event.target.matches(':focus-visible')) { go(slides.indexOf(event.target.closest('[data-slide]'))); set(false); } });
  // A slide at the edge comes to the middle first; the one in the middle opens its project.
  slides.forEach((slide, i) => slide.addEventListener('click', (event) => { if (i !== at) { event.preventDefault(); go(i); } }));
  if (typeof IntersectionObserver === 'function') new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; sync(); }, { threshold: 0.3 }).observe(gallery);
  const start = () => { show(0); set(playing); requestAnimationFrame((now) => { last = now; tick(now); }); };
  // The page and its pictures first, then the film.
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();

// Index: the picture follows the name under the pointer.
(() => {
  const list = document.querySelector('[data-index]');
  if (!list) return;
  const links = [...list.querySelectorAll('a')];
  const shots = [...document.querySelectorAll('.index-shot')];
  const show = (n) => { links.forEach((link, i) => link.classList.toggle('is-on', i === n)); shots.forEach((shot, i) => shot.classList.toggle('is-on', i === n)); };
  links.forEach((link, i) => { link.addEventListener('pointerenter', () => show(i)); link.addEventListener('focus', () => show(i)); });
})();
