// Header: it leaves while reading down and returns when scrolling up. Phones: one button opens the menu.
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  let last = window.scrollY;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const open = header.classList.contains('is-open');
    header.classList.toggle('is-solid', y > 40);
    if (y < 120 || y < last - 3 || open) header.classList.remove('is-hidden');
    else if (y > last + 3 && !header.contains(document.activeElement)) header.classList.add('is-hidden');
    last = y;
  };
  window.addEventListener('scroll', () => { if (!ticking) requestAnimationFrame(update); ticking = true; }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();

  const toggle = header.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  if (!toggle || !menu) return;
  const setOpen = (open, focus = false) => {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? toggle.dataset.close : toggle.dataset.open;
    if (open) menu.querySelector('a')?.focus({ preventScroll: true });
    else if (focus) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && header.classList.contains('is-open')) setOpen(false, true); });
  window.matchMedia('(max-width: 700px)').addEventListener('change', (event) => { if (!event.matches) setOpen(false); });
  window.addEventListener('pageshow', () => { if (header.classList.contains('is-open')) setOpen(false); });
})();

// Home: silent loops of the spots. They load and play only on screen, stop with one button, and never start
// for people who ask for less motion or less data (the still cover stays).
(() => {
  const loops = [...document.querySelectorAll('.card-loop')];
  const button = document.querySelector('[data-motion]');
  if (!loops.length || !button || typeof IntersectionObserver !== 'function') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  let paused = false;
  const visible = new Set();
  const play = (video) => {
    if (!video.src) video.src = video.dataset.src;
    video.play().then(() => video.classList.add('is-playing'), () => {});
  };
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) { visible.add(target); if (!paused) play(target); } else { visible.delete(target); target.pause(); }
    }
  }, { threshold: 0.35 });
  loops.forEach((video) => observer.observe(video));
  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    button.textContent = paused ? button.dataset.resume : button.dataset.pause;
    visible.forEach((video) => (paused ? video.pause() : play(video)));
  });
})();

// Live brand systems (src/views/systems.js).
(() => {
  let audio;
  const tone = (frequency, { length = 0.9, type = 'sine', level = 0.14 } = {}) => {
    try {
      audio ??= new AudioContext();
      const now = audio.currentTime;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + length);
    } catch { /* sound is optional */ }
  };

  for (const system of document.querySelectorAll('[data-system]')) {
    const setters = [...system.querySelectorAll('[data-set]')];
    const set = (value) => {
      system.dataset.state = value;
      setters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.set === value)));
    };
    for (const button of setters) {
      button.addEventListener('click', () => set(button.dataset.set));
      if (button.hasAttribute('data-hover')) button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') set(button.dataset.set); });
    }
    const toggle = system.querySelector('[data-toggle]');
    toggle?.addEventListener('click', () => {
      const next = system.dataset.state === '1' ? '0' : '1';
      system.dataset.state = next;
      toggle.setAttribute('aria-pressed', String(next === '1'));
      // The plate drives back in by itself so the piece can be seen again.
      if (next === '1') setTimeout(() => { system.dataset.state = '0'; toggle.setAttribute('aria-pressed', 'false'); }, 4200);
    });
  }

  // solfa: do, re, mi
  [261.63, 293.66, 329.63].forEach((frequency, i) => document.querySelector(`[data-play="solfa-${i}"]`)?.addEventListener('click', () => { tone(frequency, { length: 1.4, type: 'triangle' }); tone(frequency * 2, { length: 0.8, level: 0.05 }); }));

  // oye: the button sends rings out of the stone
  document.querySelector('[data-play="oye"]')?.addEventListener('click', (event) => {
    tone(174.61, { length: 1.6, level: 0.2 });
    tone(261.63, { length: 1.2, level: 0.09 });
    for (let i = 0; i < 4; i++) setTimeout(() => {
      const ring = document.createElement('span');
      ring.className = 'ring';
      event.target.before(ring);
      ring.addEventListener('animationend', () => ring.remove());
    }, i * 190);
  });

  // kudake: stamps on paper
  const paper = document.querySelector('.paper');
  if (paper) {
    let count = 0;
    const stamp = (x, y) => {
      const mark = document.createElement('i');
      mark.style.cssText = `left:${x}%;top:${y}%;--turn:${(Math.random() * 28 - 14).toFixed(1)}deg;--mask:url(${paper.dataset.stamp})`;
      if (++count % 3 === 0) mark.className = 'cobalt';
      paper.append(mark);
      if (paper.children.length > 60) paper.firstChild.remove();
    };
    const start = [[17, 22], [50, 30], [83, 19], [31, 55], [68, 62], [15, 84], [47, 88], [86, 86]];
    start.forEach(([x, y]) => stamp(x, y));
    paper.addEventListener('pointerdown', (event) => {
      const box = paper.getBoundingClientRect();
      stamp(((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
      tone(82, { length: 0.16, type: 'triangle', level: 0.3 });
    });
    document.querySelector('[data-stamp-one]').addEventListener('click', () => stamp(8 + Math.random() * 84, 10 + Math.random() * 80));
    document.querySelector('[data-stamp-clear]').addEventListener('click', () => { paper.replaceChildren(); count = 0; });
  }

  // remilgo: what is left on the plate decides the next box
  const mishi = document.querySelector('.mishi');
  if (mishi) {
    const names = JSON.parse(mishi.dataset.states);
    const rows = [...mishi.querySelectorAll('.mishi-row')].map((row) => [...row.querySelectorAll('.plate')]);
    const pots = [...mishi.querySelectorAll('.mishi-pots .pot')];
    const status = mishi.querySelector('[role="status"]');
    const update = () => {
      // Clean plate counts 2, half eaten 1, untouched 0. A recipe the cat mostly refuses is dropped.
      const scores = rows.map((plates) => plates.reduce((sum, plate) => sum + 2 - plate.dataset.plate, 0));
      const kept = scores.map((score) => (score > 3 ? score : 0));
      const base = kept.some(Boolean) ? kept : scores.map(() => 1);
      const total = base.reduce((a, b) => a + b, 0);
      const exact = base.map((score) => (score / total) * pots.length);
      const share = exact.map(Math.floor);
      while (share.reduce((a, b) => a + b, 0) < pots.length) {
        const next = exact.map((value, i) => [value - share[i], i]).sort((a, b) => b[0] - a[0])[0][1];
        share[next] += 1;
      }
      const box = share.flatMap((amount, i) => Array(amount).fill(i + 1));
      pots.forEach((pot, i) => { pot.className = `pot pot-${box[i]}`; pot.textContent = `0${box[i]}`; });
      const out = share.flatMap((amount, i) => (amount ? [] : [`0${i + 1}`]));
      status.textContent = out.length ? out.map((n) => mishi.dataset.out.replace('{n}', n)).join(' ') : mishi.dataset.all;
    };
    rows.flat().forEach((plate) => plate.addEventListener('click', () => {
      plate.dataset.plate = (Number(plate.dataset.plate) + 1) % 3;
      plate.setAttribute('aria-label', `${plate.dataset.label}: ${names[plate.dataset.plate]}`);
      update();
    }));
    update();
  }
})();
