// Case studies. Panels: each one pins at the top and the next slides up over it, like sheets of paper. CSS does the
// pinning (position: sticky); this measures the panels and says how much of each is covered. Without JavaScript, or
// for people who ask for less motion, the page scrolls as usual.
(() => {
  const root = document.querySelector('.case');
  const panels = root ? [...root.querySelectorAll(':scope > .panel')] : [];
  if (panels.length < 2) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const head = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pin')) || 0;
  const heights = new Map();
  let ticking = false;

  const measure = () => {
    for (const panel of panels) {
      const height = Math.round(panel.offsetHeight);
      // Panels you touch or play stay still for a moment before the next one arrives (only if they fill the screen).
      const rest = /panel--(system|spots)/.test(panel.className) && height >= window.innerHeight - head() - 2;
      panel.classList.toggle('has-rest', rest);
      if (heights.get(panel) === height) continue;
      heights.set(panel, height);
      panel.style.setProperty('--h', `${height}px`);
    }
  };
  const update = () => {
    ticking = false;
    if (still.matches) return;
    const top = head();
    const boxes = panels.map((panel) => panel.getBoundingClientRect());
    panels.forEach((panel, i) => {
      const next = boxes[i + 1];
      const visible = Math.min(boxes[i].height, window.innerHeight - top);
      const covered = next ? Math.max(0, Math.min(1, (boxes[i].bottom - next.top) / visible)) : 0;
      const value = covered < 0.002 ? 0 : Number(covered.toFixed(3));
      if (panel.covered === value) return;
      panel.covered = value;
      panel.style.setProperty('--covered', value);
      if (value > 0.9) panel.querySelectorAll('video').forEach((video) => { if (!video.paused) { video.pause(); video.resume = video.hasAttribute('data-reel'); } });
      else if (value < 0.6) panel.querySelectorAll('video').forEach((video) => { if (video.resume) { video.resume = false; video.play().catch(() => {}); } });
    });
  };
  const queue = () => { if (!ticking) requestAnimationFrame(update); ticking = true; };
  const setMode = () => { root.classList.toggle('is-stacked', !still.matches); measure(); update(); };
  new ResizeObserver(() => { measure(); queue(); }).observe(root);
  panels.forEach((panel) => new ResizeObserver(() => { measure(); queue(); }).observe(panel));
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  still.addEventListener('change', setMode);
  setMode();

  // A pinned panel counts as "in view" for the browser even when another covers it: bring it back for keyboard users.
  let tabbed = 0;
  document.addEventListener('keydown', (event) => { if (event.key === 'Tab') tabbed = performance.now(); }, true);
  root.addEventListener('focusin', (event) => {
    const panel = event.target.closest('.panel');
    if (still.matches || !panel || performance.now() - tabbed > 200) return;
    update();
    const index = panels.indexOf(panel);
    const box = event.target.getBoundingClientRect();
    if (!(panel.covered > 0.05) && box.top >= head() && box.top < window.innerHeight * 0.8) return;
    const start = root.getBoundingClientRect().top + window.scrollY + panels.slice(0, index).reduce((sum, item) => sum + item.offsetHeight + parseFloat(getComputedStyle(item).marginBottom), 0);
    const inside = box.top - panel.getBoundingClientRect().top;
    const room = window.innerHeight - head();
    const top = start - head() + Math.max(0, Math.min(inside - room / 3, panel.offsetHeight - room));
    requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' }));
  });
})();

// Showreel at the top of the case: a muted loop that starts by itself, unless the visitor asks for less motion or data.
(() => {
  const video = document.querySelector('[data-reel]');
  if (!video) return;
  const play = document.querySelector('[data-reel-play]');
  const sound = document.querySelector('[data-reel-sound]');
  const paint = () => {
    play.textContent = video.paused ? play.dataset.play : play.dataset.pause;
    sound.textContent = video.muted ? sound.dataset.off : sound.dataset.on;
  };
  for (const type of ['play', 'pause', 'volumechange']) video.addEventListener(type, paint);
  play.addEventListener('click', () => { if (video.paused) video.play().catch(() => {}); else video.pause(); });
  sound.addEventListener('click', () => {
    if (video.muted) video.currentTime = 0; // with sound, from the beginning
    video.muted = !video.muted;
    if (!video.muted) video.play().catch(() => {});
  });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) video.play().catch(() => {});
  paint();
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
