// Phones: the two-row header slides away while scrolling down and returns on scroll up.
(() => {
  const header = document.querySelector('.site-header');
  const phone = window.matchMedia('(max-width: 700px)');
  if (!header) return;
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!phone.matches || y < 140 || goingUp || header.classList.contains('is-open')) header.classList.remove('is-hidden');
    else if (goingDown && !header.contains(document.activeElement)) header.classList.add('is-hidden');
    if (goingDown || goingUp) lastY = y;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) requestAnimationFrame(update);
      ticking = true;
    },
    { passive: true },
  );
  // Keyboard users tabbing into the header always see it.
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
})();

// The mobile contact shortcut takes over once the main CTA leaves the screen.
// Native links and a visible fixed fallback remain available without this API.
(() => {
  const fixed = document.querySelector('.mobile-enquiry');
  const targets = [...document.querySelectorAll('.hero-enquiry, .gallery, .project-enquiry, .about-actions, .about-contact')];
  if (!fixed || !targets.length || typeof IntersectionObserver !== 'function') return;
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
    fixed.classList.toggle('is-redundant', visible.size > 0);
  });
  targets.forEach((target) => observer.observe(target));
})();

// Phone menu: one button opens the navigation, languages and contact as a full-screen panel.
(() => {
  const header = document.querySelector('.site-header');
  const toggle = header?.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  if (!toggle || !menu) return;
  const setOpen = (open, { focus = false } = {}) => {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? toggle.dataset.close : toggle.dataset.open;
    if (open) menu.querySelector('a')?.focus({ preventScroll: true });
    else if (focus) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) setOpen(false, { focus: true });
  });
  // Leaving the phone layout closes the panel so the desktop header is never covered.
  window.matchMedia('(max-width: 700px)').addEventListener?.('change', (event) => { if (!event.matches) setOpen(false); });
  window.addEventListener('pageshow', () => setOpen(false));
})();

// Scroll reveals: content below the fold fades up once as it enters the viewport.
// Anything already on screen stays as rendered, so there is no flash on load.
(() => {
  if (typeof IntersectionObserver !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [...document.querySelectorAll('.project-grid > .project-card, .project-story > div, .project-palette, .project-gallery > figure, .gallery-pair > figure, .gallery-row > figure, .project-result, .project-enquiry, .resume-section')];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  for (const item of items) {
    if (item.getBoundingClientRect().top < window.innerHeight) continue;
    // Siblings that enter together are staggered slightly (pairs, story columns).
    const index = [...item.parentElement.children].indexOf(item);
    item.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 80}ms`);
    item.classList.add('reveal');
    observer.observe(item);
  }
})();

// Project cards: the film that opens the case plays over the cover while the pointer (or the keyboard focus) is on them.
(() => {
  if (!window.matchMedia('(hover: hover)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  for (const film of document.querySelectorAll('.card-film')) {
    const card = film.closest('.project-card');
    let wait = 0;
    const start = () => {
      clearTimeout(wait);
      // Crossing the grid with the pointer does not download every film.
      wait = setTimeout(() => {
        if (!film.src) film.src = film.dataset.src;
        film.play().catch(() => {});
      }, 140);
    };
    const stop = () => { clearTimeout(wait); film.pause(); film.classList.remove('is-playing'); };
    film.addEventListener('playing', () => { if (!film.paused) film.classList.add('is-playing'); });
    card.addEventListener('pointerenter', start);
    card.addEventListener('pointerleave', stop);
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) start(); });
    card.addEventListener('blur', stop);
    card.addEventListener('click', stop);
  }
})();
