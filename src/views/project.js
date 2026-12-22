// Case study page. The top is reserved for the project's showreel (project.json → film); until it exists the logo
// holds the same space. Below, scenes edited per project (scenes.js) as full-width panels (case.css),
// then credits and the next brand.
import { hasLogo, themedLogo } from '../brand.js';
import { ORIGIN, PERSON_ID } from '../config.js';
import { CONTACT_PAGE, CONTENT, PAGES, projectName, projectPath } from '../content.js';
import { LEGAL_PAGES } from '../legal.js';
import { absoluteUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { largestUrl } from '../lib/picture.js';
import { layout } from './layout.js';
import { breadcrumbs, graph, person, website } from './schema.js';
import { visibleBreadcrumbs } from './journey.js';
import { galleryAlt, panel, renderScenes, showreel } from './scenes.js';

export const themeStyle = (project) => {
  const theme = project.theme ?? { field: '#111111', onField: '#ffffff', ground: '#ffffff', ink: '#111111' };
  return `--field:${theme.field};--on-field:${theme.onField};--ground:${theme.ground};--ink:${theme.ink}`;
};

function credits(project, lang, t) {
  const rows = [
    [t.client, project.client],
    [t.role, project.role[lang]],
    [t.deliverables, project.deliverables[lang].join(', ')],
    [t.tools, project.tools.join(', ')],
    [t.year, String(project.year)],
  ].filter(([, value]) => value);
  return html`<section class="credits" aria-label="${t.credits}"><dl>${rows.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>${project.conceptual ? html`<p>${project.result[lang]} ${t.simulated}</p>` : ''}</section>`;
}

// Images marked with a language (lang: 'es' | 'en') only appear on that language's page.
export const forLang = (images, lang) => images.filter((image) => !image.lang || image.lang === lang);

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
  const next = siblings.length > 1 && index >= 0 ? siblings[(index + 1) % siblings.length] : null;
  const cover = project.cover;

  const theme = themeStyle(project);
  const body = html`<article class="case case--${project.slug}" style="${theme}">
  ${visibleBreadcrumbs(lang, name)}
  ${panel(html`<header class="opening${project.film ? ' has-film' : ''}">
    ${showreel(project, lang, t.project, name)}
    <div class="opening-text">
      <h1>${name}</h1>
      <p class="opening-line">${project.line[lang] || intro}</p>
      <p class="opening-facts">${category}, ${project.year}${project.conceptual ? html`<br>${t.project.conceptual}` : ''}</p>
    </div>
  </header>`, 'panel--field')}
  ${renderScenes(project, lang, t.project, name)}
  ${panel(credits(project, lang, t.project))}
  ${next ? panel(html`<nav class="next-project" aria-label="${t.project.pagerLabel}"><a href="${projectPath(next, lang)}" rel="next"><span class="next-label">${t.project.next}: ${projectName(next, lang)}</span>${hasLogo(next.slug) ? themedLogo(next) : html`<span class="next-name" aria-hidden="true">${projectName(next, lang)}</span>`}</a></nav>`, 'panel--field', themeStyle(next)) : ''}
</article>
`;

  return layout({
    lang,
    page: 'home',
    mainClass: 'case-main',
    alternates: { en: projectPath(project, 'en'), es: projectPath(project, 'es') },
    title: `${name} · ${category} — Javier Traver`,
    description,
    shareImage: { url: absoluteUrl(cover.og ?? largestUrl(cover)), ...(cover.og ? { width: 1200, height: 630 } : {}), alt: name },
    schema: schema(project, lang, path, name, description),
    styles: ['/assets/case.css'],
    scripts: [{ src: '/assets/case.js' }],
    body,
  });
}
