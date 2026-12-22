// Case study page: introduction, project facts, captioned gallery and result.
// Project images stay in the page at one shared width, without a click-through viewer.
import { ORIGIN, PERSON_ID } from '../config.js';
import { CONTACT_PAGE, CONTENT, PAGES, projectName, projectPath } from '../content.js';
import { LEGAL_PAGES } from '../legal.js';
import { absoluteUrl, assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { largestUrl, picture } from '../lib/picture.js';
import { layout } from './layout.js';
import { breadcrumbs, graph, person, website } from './schema.js';
import { visibleBreadcrumbs } from './journey.js';
import { accentStyle, coverTransition } from './home.js';

const PROJECT_IMAGE_SIZES = '(max-width: 700px) calc(100vw - 40px), (max-width: 1216px) calc(100vw - 96px), 1120px';

function facts(project, lang, t) {
  const rows = [
    [t.client, project.client],
    [t.discipline, CONTENT[lang].categories[project.category] ?? project.category],
    [t.year, String(project.year)],
    [t.role, project.role[lang]],
    [t.deliverables, project.deliverables[lang].join(', ')],
    [t.tools, project.tools.join(' · ')],
  ].filter(([, value]) => value);
  return html`<dl class="project-facts">${rows.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>`;
}

// Long description for Google Images: project, the short visible caption and the author.
export const galleryAlt = (image, index, total, name, lang, imageAlt) => {
  const caption = image.caption[lang]?.replace(/\.$/, '');
  return caption ? `${name} · ${caption} — Javier Traver` : imageAlt(name, index + 1, total);
};

function figure(image, index, total, name, lang, t, inRow = false) {
  const caption = image.caption[lang];
  return html`<figure${inRow ? html` style="--r:${(image.width / image.height).toFixed(3)}"` : ''}><div class="project-image">${picture(image, {
    alt: galleryAlt(image, index, total, name, lang, t.imageAlt),
    sizes: PROJECT_IMAGE_SIZES,
  })}</div>${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

// The spot plays only when the visitor presses play (preload="none"): nothing heavy loads before.
// Several spots share one row (a vertical and a horizontal cut sit side by side at the same height).
// A spot with "row" goes inside the gallery row of the images that share that name instead.
function spots(project, lang, images) {
  const rows = new Set(images.map((image) => image.row).filter(Boolean));
  const free = project.videos.filter((video) => !rows.has(video.row));
  const items = free.map((video) => spot(video, lang, free.length > 1));
  return items.length > 1 ? html`<div class="gallery-row">${items}</div>` : items;
}

function spot(video, lang, inRow = false) {
  const [w, h] = video.aspect.split(':');
  const caption = video.caption[lang];
  return html`<figure class="project-video" style="--video-ratio: ${w} / ${h}${inRow ? `;--r:${(w / h).toFixed(3)}` : ''}"><video controls playsinline preload="none" poster="${largestUrl(video.poster)}" aria-label="${caption}"><source src="${assetUrl(video.src)}" type="video/mp4"></video>${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

// Project film (project.json → film): plays over the cover, by itself and without sound; the buttons under it
// pause it and turn the sound on (public/assets/film.js). Without JavaScript it is a normal video with controls.
const FILM = {
  es: { play: 'Reproducir', pause: 'Pausar', on: 'Quitar sonido', off: 'Activar sonido' },
  en: { play: 'Play', pause: 'Pause', on: 'Mute', off: 'Turn sound on' },
};
const ICON = {
  play: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>`,
  pause: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>`,
  muted: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/></svg>`,
  sound: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>`,
};

function hero(project, name, lang) {
  const { film, cover } = project;
  const image = picture(cover, { alt: name, sizes: PROJECT_IMAGE_SIZES, priority: true });
  if (!film) return html`<div class="project-hero" style="${coverTransition(project)}">${image}</div>`;
  const t = FILM[lang];
  return html`<div class="project-hero has-film" style="${coverTransition(project)}" data-film>${image}<video controls muted loop playsinline preload="none" poster="${assetUrl(film.poster)}" aria-label="${film.alt[lang]}">${film.small ? html`<source src="${assetUrl(film.small)}" type="video/mp4" media="(max-width: 700px)">` : ''}<source src="${assetUrl(film.src)}" type="video/mp4"></video></div>
  <div class="film-bar"><p>${film.caption[lang]}</p><div class="film-controls" data-film-controls hidden><button type="button" data-film-toggle data-state="off" data-on="${t.pause}" data-off="${t.play}">${ICON.play}${ICON.pause}<span>${t.play}</span></button><button class="film-sound" type="button" data-film-sound data-state="off" data-on="${t.on}" data-off="${t.off}">${ICON.muted}${ICON.sound}<span>${t.off}</span></button></div></div>`;
}

// Interactive piece with its own page (public/<name>/). It loads near the viewport and starts only when the
// visitor presses it. The height follows the column: 16:9 on desktop, close to 4:5 on phones.
function piece(project, lang) {
  if (!project.piece) return '';
  const { src, title, caption } = project.piece;
  return html`<figure class="project-piece"><iframe src="${src}?lang=${lang}" title="${title[lang]}" loading="lazy" allowfullscreen style="display:block;width:100%;height:clamp(420px, 52vw, 630px);border:0"></iframe>${caption[lang] ? html`<figcaption>${caption[lang]}</figcaption>` : ''}</figure>`;
}

// Images marked with a language (lang: 'es' | 'en') only appear on that language's page.
export const forLang = (images, lang) => images.filter((image) => !image.lang || image.lang === lang);

// Consecutive images with the same "row" share one line at the same height (horizontal reading on desktop).
function gallery(images, name, lang, t, videos = []) {
  const out = [];
  for (let i = 0; i < images.length;) {
    const row = images[i].row;
    let j = i + 1;
    while (row && j < images.length && images[j].row === row) j++;
    const clips = row ? videos.filter((video) => video.row === row) : [];
    const inRow = j - i + clips.length > 1;
    const group = [...images.slice(i, j).map((image, k) => figure(image, i + k, images.length, name, lang, t, inRow)), ...clips.map((video) => spot(video, lang, inRow))];
    out.push(inRow ? html`<div class="gallery-row">${group}</div>` : group[0]);
    i = j;
  }
  return out;
}

function palette(project, lang, t) {
  if (!project.palette.length) return '';
  const total = project.palette.reduce((sum, swatch) => sum + (swatch.share || 0), 0);
  return html`<section class="project-palette" aria-labelledby="palette-title"><h3 id="palette-title">${t.palette}</h3>${project.paletteNote[lang] ? html`<p class="palette-note">${project.paletteNote[lang]}</p>` : ''}<ul>${project.palette.map((swatch) => {
    const grow = total ? swatch.share : 1;
    return html`<li style="flex-grow:${grow};--swatch:${swatch.hex}"><span class="swatch-chip" aria-hidden="true"></span><strong>${swatch.name[lang]}</strong><code>${swatch.hex}</code>${swatch.share ? html`<span>${t.paletteShare(swatch.share)}</span>` : ''}</li>`;
  })}</ul></section>`;
}

function design(project, lang, t) {
  if (!project.designDetails.length && !project.palette.length) return '';
  return html`<section class="project-design" aria-labelledby="design-title"><h2 id="design-title">${t.designTitle}</h2>
  <div class="project-design-details">${project.designDetails.map(section => html`<div><h3>${section.title[lang]}</h3><p>${section.text[lang]}</p></div>`)}</div>
  ${palette(project, lang, t)}</section>`;
}

/** Pixel size of the largest published version (the URL listed in metadata). */
function largestSize(image) {
  const width = image.src ? image.width : image.webp.at(-1)[1];
  return { width, height: Math.round((image.height * width) / image.width) };
}

function schema(project, lang, path, name, description) {
  const t = CONTENT[lang];
  const pageUrl = ORIGIN + path;
  // Rights information: Google Images shows a «Licensable» badge with it.
  const rights = {
    creator: { '@id': PERSON_ID },
    creditText: 'Javier Traver',
    copyrightNotice: `© ${project.year} Javier Traver`,
    license: ORIGIN + LEGAL_PAGES.legal[lang],
    acquireLicensePage: ORIGIN + CONTACT_PAGE[lang],
  };
  const cover = {
    '@type': 'ImageObject',
    '@id': `${pageUrl}#cover`,
    contentUrl: absoluteUrl(largestUrl(project.cover)),
    url: absoluteUrl(largestUrl(project.cover)),
    name,
    caption: `${name} — Javier Traver`,
    description,
    ...largestSize(project.cover),
    ...rights,
    isPartOf: { '@id': `${pageUrl}#work` },
  };
  const imageNodes = forLang(project.images, lang).map((image, index) => ({
    '@type': 'ImageObject',
    '@id': `${pageUrl}#image-${index + 1}`,
    contentUrl: absoluteUrl(largestUrl(image)),
    url: absoluteUrl(largestUrl(image)),
    ...largestSize(image),
    name: galleryAlt(image, index, forLang(project.images, lang).length, name, lang, t.project.imageAlt),
    caption: galleryAlt(image, index, forLang(project.images, lang).length, name, lang, t.project.imageAlt),
    ...rights,
  }));
  const videoNodes = project.videos.map((video, index) => ({
    '@type': 'VideoObject',
    '@id': `${pageUrl}#video-${index + 1}`,
    name: `${name} · ${video.title?.[lang] || `Spot ${video.aspect}`}`,
    description: video.caption[lang] || description,
    thumbnailUrl: absoluteUrl(largestUrl(video.poster)),
    contentUrl: absoluteUrl(video.src),
    uploadDate: video.date,
    duration: `PT${video.duration}S`,
    inLanguage: lang,
    creator: { '@id': PERSON_ID },
    isPartOf: { '@id': `${pageUrl}#work` },
  }));
  if (project.film) videoNodes.unshift({
    '@type': 'VideoObject',
    '@id': `${pageUrl}#film`,
    name: `${name} · ${project.film.caption[lang]}`,
    description: project.film.alt[lang],
    thumbnailUrl: absoluteUrl(project.film.poster),
    contentUrl: absoluteUrl(project.film.src),
    uploadDate: project.film.date,
    duration: `PT${project.film.duration}S`,
    inLanguage: lang,
    creator: { '@id': PERSON_ID },
    isPartOf: { '@id': `${pageUrl}#work` },
  });
  const pieceNode = project.piece && {
    '@type': 'CreativeWork',
    '@id': `${pageUrl}#piece`,
    name: project.piece.title[lang],
    description: project.piece.caption[lang],
    url: absoluteUrl(project.piece.src),
    dateCreated: project.piece.date,
    inLanguage: lang,
    creator: { '@id': PERSON_ID },
    isPartOf: { '@id': `${pageUrl}#work` },
  };
  return graph(
    person(lang),
    website(),
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#page`,
      url: pageUrl,
      name: `${name} — Javier Traver`,
      description,
      inLanguage: lang,
      isPartOf: { '@id': `${ORIGIN}/#website` },
      mainEntity: { '@id': `${pageUrl}#work` },
      primaryImageOfPage: { '@id': cover['@id'] },
    },
    {
      '@type': 'CreativeWork',
      '@id': `${pageUrl}#work`,
      name,
      genre: t.categories[project.category] ?? project.category,
      ...(project.conceptual ? { creativeWorkStatus: t.project.conceptual } : {}),
      creator: { '@id': PERSON_ID },
      dateCreated: project.date,
      ...(project.client ? { sourceOrganization: { '@type': 'Organization', name: project.client } } : {}),
      ...(project.intro[lang] ? { abstract: project.intro[lang] } : {}),
      thumbnailUrl: cover.contentUrl,
      image: [cover, ...imageNodes].map((node) => ({ '@id': node['@id'] })),
      ...(videoNodes.length ? { video: videoNodes.map((node) => ({ '@id': node['@id'] })) } : {}),
      ...(pieceNode ? { hasPart: { '@id': pieceNode['@id'] } } : {}),
      ...(project.behance ? { sameAs: project.behance } : {}),
      inLanguage: lang,
    },
    breadcrumbs(lang, [[name, path]]),
    cover,
    ...imageNodes,
    ...videoNodes,
    ...(pieceNode ? [pieceNode] : []),
  );
}

/**
 * @param {object} project  Project from content/.
 * @param {object[]} siblings  Projects to page through (same list the project belongs to).
 */
export function projectPage(project, siblings, lang) {
  const t = CONTENT[lang];
  const name = projectName(project, lang);
  const category = t.categories[project.category] ?? project.category;
  const intro = project.intro[lang];
  const description = intro || t.project.description(name, category, forLang(project.images, lang).length, project.year);
  const path = projectPath(project, lang);
  const index = siblings.indexOf(project);
  const previous = index > 0 ? siblings[index - 1] : null;
  const next = index >= 0 ? siblings[index + 1] : null;
  const cover = project.cover;

  return layout({
    lang,
    page: 'home',
    alternates: { en: projectPath(project, 'en'), es: projectPath(project, 'es') },
    title: `${name} · ${category} — Javier Traver`,
    description,
    shareImage: { url: absoluteUrl(cover.og ?? largestUrl(cover)), ...(cover.og ? { width: 1200, height: 630 } : {}), alt: name },
    enquiry: true,
    ...(project.film ? { styles: ['/assets/film.css'], scripts: [{ src: '/assets/film.js' }] } : {}),
    schema: schema(project, lang, path, name, description),
    body: html`<article class="project-page"${accentStyle(project) ? html` style="${accentStyle(project)}"` : ''}>
  ${visibleBreadcrumbs(lang, name)}
  <header class="project-header">
    <p class="overline">${category} · ${project.year}${project.conceptual ? ` · ${t.project.conceptual}` : ''}</p>
    <h1>${name}</h1>
    <p class="project-intro">${intro || t.project.intro(category, project.year)}</p>
  </header>
  ${hero(project, name, lang)}
  <div class="project-summary">
    ${facts(project, lang, t.project)}
  </div>
  ${project.caseStudy.length ? html`<section class="project-story" aria-label="${t.project.story}">${project.caseStudy.map(section => html`<div><h2>${section.title[lang]}</h2><p>${section.text[lang]}</p></div>`)}</section>` : ''}
  ${design(project, lang, t.project)}
  <div class="project-gallery">${piece(project, lang)}${spots(project, lang, forLang(project.images, lang))}${gallery(forLang(project.images, lang), name, lang, t.project, project.videos)}</div>
  ${project.result[lang] ? html`<section class="project-result"><h2>${t.project.resultTitle}</h2><p>${project.result[lang]}</p></section>` : ''}
  <nav class="project-pager" aria-label="${t.project.pagerLabel}">${
    previous ? html`<a href="${projectPath(previous, lang)}" rel="prev"${accentStyle(previous) ? html` style="${accentStyle(previous)}"` : ''}>${t.project.previous}<span>${projectName(previous, lang)}</span></a>` : html`<span></span>`
  }${next ? html`<a href="${projectPath(next, lang)}" rel="next"${accentStyle(next) ? html` style="${accentStyle(next)}"` : ''}>${t.project.next}<span>${projectName(next, lang)}</span></a>` : ''}</nav>
</article>
`,
  });
}
