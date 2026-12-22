// Projects open over the portfolio: the card grows into a sheet with the whole case study, and closing it puts the
// card back where it was. The address changes, so the project can be shared, and Back closes it. Without this script,
// with a modified click or if anything fails, the link opens the project's own page.
(() => {
  const main = document.querySelector('main');
  if (!main || typeof HTMLDialogElement !== 'function' || !HTMLDialogElement.prototype.showModal) return;
  const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  const text = lang === 'es' ? { close: 'Cerrar proyecto' } : { close: 'Close project' };
  const PROJECT = /^\/(?:es\/)?projects\/([a-z0-9-]+)\/$/;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cache = new Map();

  // The project's page is the only source: its article is read from there.
  const assets = new Map();
  const asset = (tag, url, attribute) => {
    if (!assets.has(url)) assets.set(url, [...document.querySelectorAll(tag)].some((node) => node.getAttribute(attribute) === url) ? Promise.resolve() : new Promise((resolve, reject) => {
      const node = document.createElement(tag);
      if (tag === 'link') node.rel = 'stylesheet';
      node.onload = resolve;
      node.onerror = reject;
      node[attribute] = url;
      document.head.append(node);
    }));
    return assets.get(url);
  };
  const read = async (href) => {
    const response = await fetch(href);
    if (!response.ok) throw new Error(response.status);
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const article = page.querySelector('article.case');
    await Promise.all([
      asset('link', page.querySelector('link[href*="/case.css"]').getAttribute('href'), 'href'),
      asset('script', page.querySelector('script[src*="/case.js"]').getAttribute('src'), 'src'),
    ]);
    return { article, title: page.title };
  };
  // The first picture of the project, ready before the card starts to grow (or half a second later at most).
  const prepare = async (project) => {
    const { article } = project;
    const poster = article.querySelector('.reel video')?.getAttribute('poster');
    const picture = article.querySelector('.reel picture');
    const image = poster ? Object.assign(new Image(), { src: poster }) : picture && document.importNode(picture, true).querySelector('img');
    if (image) project.ready = Promise.race([image.decode().catch(() => {}), new Promise((resolve) => { setTimeout(resolve, 500); })]);
    return project;
  };
  const load = (href) => {
    if (!cache.has(href)) cache.set(href, (window.sirtraverLoad ?? read)(href).then(prepare).catch((error) => { cache.delete(href); throw error; }));
    return cache.get(href);
  };

  const dialog = document.createElement('dialog');
  dialog.className = 'sheet';
  dialog.innerHTML = '<div class="sheet-scroll" tabindex="-1"></div><button type="button" class="sheet-close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  const scroller = dialog.firstElementChild;
  const closeButton = dialog.lastElementChild;
  closeButton.setAttribute('aria-label', text.close);
  document.body.append(dialog);

  let opener; // the link that was pressed
  let byKeyboard = false; // how it was opened: only then the card shows its focus ring on closing
  let home; // title of the page underneath
  let busy = false;
  const announce = (open) => document.dispatchEvent(new CustomEvent('sirtraver:sheet', { detail: open }));
  const mediaOf = (link) => link?.querySelector('.card-media, .slide-media') ?? null;
  const onScreen = (node) => { const box = node?.getBoundingClientRect(); return Boolean(box?.width) && box.bottom > 0 && box.top < innerHeight; };

  // The card and the sheet share a name, so the browser draws one growing into the other.
  async function morph(media, update) {
    if (still() || !document.startViewTransition || !onScreen(media)) { update(); return; }
    const own = media.style.viewTransitionName;
    const opening = !dialog.open;
    (opening ? media : dialog).style.viewTransitionName = 'sheet';
    if (!opening) media.style.viewTransitionName = 'none';
    media.dataset.morph = '';
    document.documentElement.classList.add('is-morphing');
    const transition = document.startViewTransition(() => {
      (opening ? media : dialog).style.viewTransitionName = 'none';
      update();
      (opening ? dialog : media).style.viewTransitionName = 'sheet';
    });
    await transition.finished.catch(() => {});
    document.documentElement.classList.remove('is-morphing');
    dialog.style.viewTransitionName = '';
    media.style.viewTransitionName = own;
    delete media.dataset.morph;
  }

  const fill = ({ article, title }) => {
    const copy = document.importNode(article, true);
    scroller.replaceChildren(copy);
    scroller.scrollTop = 0;
    document.title = title;
    dialog.setAttribute('aria-label', copy.querySelector('h1')?.textContent ?? title);
    return copy;
  };
  async function open(link, keyboard) {
    if (busy) return;
    byKeyboard = keyboard;
    busy = true;
    const href = link.getAttribute('href');
    try {
      const project = await load(href);
      await project.ready;
      opener = link;
      home = document.title;
      let copy;
      announce(true);
      await morph(mediaOf(link), () => {
        copy = fill(project);
        document.documentElement.classList.add('has-sheet');
        dialog.showModal();
        scroller.focus({ preventScroll: true });
      });
      history.pushState({ sheet: true }, '', href);
      window.sirtraverCase?.(copy);
    } catch { location.assign(href); }
    busy = false;
  }
  async function next(href) {
    try {
      const project = await load(href);
      const copy = fill(project);
      if (!still()) scroller.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
      history.replaceState({ sheet: true }, '', href);
      const slug = copy.className.match(/case--([a-z0-9-]+)/)?.[1];
      opener = main.querySelector(`.project-card[data-project="${slug}"]`) ?? opener;
      window.sirtraverCase?.(copy);
      scroller.focus({ preventScroll: true });
    } catch { location.assign(href); }
  }
  async function shut() {
    if (!dialog.open || busy) return;
    busy = true;
    scroller.querySelectorAll('video').forEach((video) => video.pause());
    // Focus goes back to the card (the browser does it as the sheet closes). The gallery ignores that focus, and the card
    // draws no ring if it was opened with a mouse or a finger.
    const card = opener;
    if (card) {
      card.dataset.returned = byKeyboard ? 'keyboard' : 'pointer';
      card.addEventListener('blur', () => delete card.dataset.returned, { once: true });
    }
    await morph(mediaOf(opener), () => {
      document.documentElement.classList.remove('has-sheet');
      dialog.close();
    });
    scroller.replaceChildren();
    document.title = home;
    opener?.focus({ preventScroll: true });
    announce(false);
    busy = false;
  }
  const close = () => { if (history.state?.sheet) history.back(); else shut(); };

  const target = (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return null;
    return window.sirtraverIsProject?.(link) ?? (link.origin === location.origin && PROJECT.test(link.pathname)) ? link : null;
  };
  // Last in line: the gallery first brings to the middle the slide at its edge.
  addEventListener('click', (event) => {
    const link = target(event);
    if (!link) return;
    if (dialog.contains(link)) { event.preventDefault(); next(link.getAttribute('href')); }
    else if (main.contains(link)) { event.preventDefault(); open(link, event.detail === 0); }
  });
  main.addEventListener('pointerover', (event) => { const link = target(event); if (link && event.pointerType === 'mouse') load(link.getAttribute('href')).catch(() => {}); });
  closeButton.addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
  addEventListener('popstate', () => { if (dialog.open) shut(); else if (history.state?.sheet) location.reload(); });
})();
