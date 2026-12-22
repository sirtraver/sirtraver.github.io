import { ORIGIN, PERSON_ID } from '../config.js';
import { CONTACT_PAGE, CONTENT, PAGES, projectName, projectPath } from '../content.js';
import { absoluteUrl, assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { largestUrl, picture } from '../lib/picture.js';
import { layout } from './layout.js';
import { breadcrumbs, graph, itemList, person, portraitImage, webPage, website } from './schema.js';
import { JOURNEY } from './journey.js';

const imageId = (project) => `${absoluteUrl('/')}#project-image-${project.slug}`;

// Two equal columns on every screen wider than a phone.
const CARD_SIZES = '(max-width: 700px) calc(100vw - 32px), (max-width: 1360px) calc(50vw - 60px), 620px';

export const categoryLine = (project, lang) => `${CONTENT[lang].categories[project.category] ?? project.category} · ${project.year}${project.conceptual ? ` · ${CONTENT[lang].project.conceptual}` : ''}`;
const cardKind = (project, lang) => `${CONTENT[lang].categories[project.category] ?? project.category}${project.conceptual ? ` · ${CONTENT[lang].project.conceptual}` : ''}`;

// Most saturated colour of the project's own palette; tints its card and case study. Empty without a palette.
export function projectAccent(project) {
  let best = '';
  let bestChroma = 0.18;
  for (const { hex } of project.palette ?? []) {
    const match = /^#([0-9A-F]{6})$/i.exec(hex);
    if (!match) continue;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16) / 255);
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (chroma > bestChroma) [best, bestChroma] = [hex, chroma];
  }
  return best;
}
export const accentStyle = (project) => (projectAccent(project) ? `--accent:${projectAccent(project)}` : '');

// Shared by the card cover and the case-study hero so the View Transition can morph one into the other.
export const coverTransition = (project) => `view-transition-name:cover-${project.slug}`;

// Silent loops cut from the published spots: they play over the hover image while the pointer is on the card (site.js).
const LOOPS = new Set(['oye', 'brasa', 'colorsplash', 'solfa', 'kudake']);

export function projectCard(project, lang, { priority = false } = {}) {
  const name = projectName(project, lang);
  const sizes = CARD_SIZES;
  const hover = project.hover ? html`<div class="card-hover" aria-hidden="true">${picture(project.hover, { alt: '', sizes })}${LOOPS.has(project.slug) ? html`<video class="card-loop" muted loop playsinline preload="none" tabindex="-1" data-src="${assetUrl(`/video/loops/${project.slug}.mp4`)}"></video>` : ''}</div>` : '';
  return html`<a class="project-card" href="${projectPath(project, lang)}" data-project="${project.slug}"${accentStyle(project) ? html` style="${accentStyle(project)}"` : ''}><div class="card-media" style="${coverTransition(project)}${project.coverPosition ? `;--cover-position:${project.coverPosition}` : ''}">${picture(project.cover, { alt: name, sizes, priority })}${hover}</div><div class="card-caption"><h3>${name}</h3><span class="card-year">${project.year}</span></div><p class="card-line">${project.line?.[lang] || project.intro[lang]}</p><p class="card-kind">${cardKind(project, lang)}</p></a>`;
}

function schema(lang, projects) {
  const t = CONTENT[lang].home;
  return graph(
    person(lang),
    website(),
    webPage({
      type: 'CollectionPage',
      path: PAGES.home[lang],
      lang,
      name: t.title,
      description: t.description,
      // The face, not a project cover: searches for «sirtraver» or «Javier Traver» show it as the thumbnail.
      primaryImageOfPage: { '@id': `${ORIGIN}/#portrait` },
      image: { '@id': `${ORIGIN}/#portrait` },
    }),
    portraitImage(lang, `${ORIGIN}/#portrait`),
    breadcrumbs(lang),
    itemList(
      t.listName,
      projects.map((p) => ({
        '@type': 'CreativeWork',
        name: projectName(p, lang),
        url: absoluteUrl(projectPath(p, lang)),
        ...(p.behance ? { sameAs: p.behance } : {}),
        image: { '@id': imageId(p) },
        creator: { '@id': PERSON_ID },
      })),
    ),
    ...projects.map((p) => ({
      '@type': 'ImageObject',
      '@id': imageId(p),
      contentUrl: absoluteUrl(largestUrl(p.cover)),
      url: absoluteUrl(largestUrl(p.cover)),
      name: projectName(p, lang),
      caption: `${projectName(p, lang)} — Javier Traver`,
      isPartOf: { '@id': `${absoluteUrl(projectPath(p, lang))}#work` },
      creator: { '@id': PERSON_ID },
      creditText: 'Javier Traver',
      width: p.cover.width,
      height: p.cover.height,
    })),
  );
}

// The opening gallery: one project at a time, large, with the next one showing at the edge. The rest go to the grid.
const FEATURED = ['brasa', 'oye', 'remilgo', 'solfa'];
const SPOTS = new Set(['brasa', 'oye']); // short silent loops, for a project (or a phone) without its film

/**
 * The film of a slide. A project with a showreel (project.json → film) plays it whole; otherwise, its short loop.
 * On phones the slide is upright and would cut the titles of a horizontal film: they get the vertical cut or the loop.
 */
function slideVideo({ slug, film }) {
  const loop = (cut = '') => (SPOTS.has(slug) ? assetUrl(`/video/loops/${slug}${cut}.mp4`) : '');
  const wide = film ? assetUrl(film.src) : loop();
  const light = film?.small ? assetUrl(film.small) : wide;
  const upright = film?.vertical ? assetUrl(film.vertical) : loop('-m');
  if (!wide && !upright) return '';
  return html`<video muted playsinline preload="none" tabindex="-1" aria-hidden="true" data-src="${wide}" data-light="${light}" data-upright="${upright}"${film ? html` data-whole="${film.vertical ? 'all' : 'wide'}"` : ''}></video>`;
}

function gallery(projects, lang, t) {
  const slide = (p, i) => {
    const name = projectName(p, lang);
    return html`<li class="slide" data-slide><a href="${projectPath(p, lang)}"><div class="slide-media"${p.coverPosition ? html` style="--cover-position:${p.coverPosition}"` : ''}>${picture(p.cover, { alt: name, sizes: '(max-width: 700px) 88vw, 1180px', priority: i === 0 })}${slideVideo(p)}</div><h2>${name}</h2><p>${p.line[lang] || p.intro[lang]}</p></a></li>`;
  };
  return html`<section class="gallery" aria-label="${t.galleryLabel}" data-gallery>
<ul class="gallery-track">${projects.map(slide)}</ul>
<div class="gallery-controls"><div class="gallery-dots">${projects.map((p, i) => html`<button type="button" aria-label="${t.goTo} ${projectName(p, lang)}"${i === 0 ? html` aria-current="true"` : ''}><span></span></button>`)}</div><button type="button" class="gallery-pause" data-pause="${t.pause}" data-resume="${t.resume}">${t.pause}</button></div>
</section>`;
}

// Every project as a list of names, with its picture beside it.
function projectIndex(projects, lang, t) {
  return html`<section class="index" aria-labelledby="index-title"><h2 id="index-title">${t.indexTitle}</h2><div class="index-body"><ol data-index>${projects.map((p, i) => html`<li><a href="${projectPath(p, lang)}"${i === 0 ? html` class="is-on"` : ''}><span>${projectName(p, lang)}</span><small>${CONTENT[lang].categories[p.category] ?? p.category}, ${p.year}</small></a></li>`)}</ol>
<div class="index-shots" aria-hidden="true">${projects.map((p, i) => html`<div class="index-shot${i === 0 ? ' is-on' : ''}"${p.coverPosition ? html` style="--cover-position:${p.coverPosition}"` : ''}>${picture(p.cover, { alt: '', sizes: '(max-width: 900px) 1px, 46vw' })}</div>`)}</div></div></section>`;
}

/**
 * @param {'en'|'es'} lang
 * @param {object} data
 * @param {object[]} data.projects  Active projects, in portfolio order.
 * @param {object[]} [data.archived]  Earlier projects: they only appear in the index.
 */
export function homePage(lang, { projects, archived = [] }) {
  const t = CONTENT[lang].home;
  const featured = FEATURED.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  const rest = projects.filter((p) => !featured.includes(p));
  const cv = lang === 'es' ? '/cv/' : '/resume/';
  return layout({
    lang,
    page: 'home',
    title: t.title,
    description: t.description,
    schema: schema(lang, projects),
    mainClass: 'home-main',
    styles: ['/assets/home.css', '/assets/sheet.css'],
    scripts: [{ src: '/assets/home.js' }, { src: '/assets/sheet.js' }],
    body: html`<section class="home-intro"><h1>${t.heading}</h1><p>${t.lead}</p><p class="home-available">${t.available}</p></section>
${featured.length ? gallery(featured, lang, t) : ''}
<section class="project-grid" aria-label="${t.gridLabel}">${rest.map((p) => projectCard(p, lang))}</section>
${projectIndex([...projects, ...archived], lang, t)}
<section class="home-closing" aria-labelledby="closing-title"><h2 id="closing-title">${t.contactTitle}</h2><p>${t.contactText}</p><p class="home-closing-links"><a class="pill" href="${CONTACT_PAGE[lang]}">${JOURNEY[lang].shortCta}</a><a class="pill pill--light" href="${cv}">${CONTENT[lang].about.cvLink}</a></p></section>
`,
  });
}
