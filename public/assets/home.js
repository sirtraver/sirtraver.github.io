// Home gallery: advances by itself until the visitor takes over (scroll, dots, focus or pause). The spot of the slide
// in view plays without sound. With reduced motion nothing moves on its own.
(() => {
  const gallery = document.querySelector('[data-gallery]');
  if (!gallery) return;
  const track = gallery.querySelector('.gallery-track');
  const slides = [...gallery.querySelectorAll('[data-slide]')];
  const dots = [...gallery.querySelectorAll('.gallery-dots button')];
  const pause = gallery.querySelector('.gallery-pause');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 700px)').matches; // phones get the upright, lighter cut
  let at = -1;
  let playing = !still;
  let seen = true;
  let timer = 0;

  const centre = (slide) => slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
  const nearest = () => slides.reduce((best, slide, i) => (Math.abs(centre(slide) - track.scrollLeft) < Math.abs(centre(slides[best]) - track.scrollLeft) ? i : best), 0);
  const video = (i) => slides[i]?.querySelector('video');
  const sync = () => slides.forEach((slide, i) => {
    const film = video(i);
    if (!film) return;
    if (i === at && playing && seen && !navigator.connection?.saveData) {
      if (!film.src) film.src = small ? film.dataset.small : film.dataset.src;
      film.play().then(() => film.classList.add('is-playing'), () => {});
    } else film.pause();
  });
  const schedule = () => { clearTimeout(timer); if (playing && seen) timer = setTimeout(() => go(at + 1), video(at) ? 9000 : 5500); };
  const show = (i) => {
    if (i === at) return;
    at = i;
    slides.forEach((slide, n) => slide.classList.toggle('is-on', n === i));
    dots.forEach((dot, n) => (n === i ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    sync();
    schedule();
  };
  const go = (i) => track.scrollTo({ left: centre(slides[(i + slides.length) % slides.length]), behavior: still ? 'auto' : 'smooth' });
  const set = (value) => { playing = value; pause.textContent = playing ? pause.dataset.pause : pause.dataset.resume; sync(); schedule(); };

  let frame = 0;
  track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; show(nearest()); }); }, { passive: true });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { clearTimeout(timer); go(i); }));
  pause.addEventListener('click', () => set(!playing));
  track.addEventListener('pointerdown', () => clearTimeout(timer));
  track.addEventListener('focusin', (event) => { if (event.target.matches(':focus-visible')) { clearTimeout(timer); go(slides.indexOf(event.target.closest('[data-slide]'))); set(false); } });
  // A slide at the edge comes to the middle first; the one in the middle opens its project.
  slides.forEach((slide, i) => slide.addEventListener('click', (event) => { if (i !== at) { event.preventDefault(); go(i); } }));
  if (typeof IntersectionObserver === 'function') new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; sync(); schedule(); }, { threshold: 0.3 }).observe(gallery);
  show(0);
  set(playing);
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
