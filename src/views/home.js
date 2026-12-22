import { ORIGIN, PERSON_ID } from '../config.js';
import { ARCHIVE_PAGE, CONTACT_PAGE, CONTENT, PAGES, projectName, projectPath } from '../content.js';
import { absoluteUrl, assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { largestUrl, picture } from '../lib/picture.js';
import { layout } from './layout.js';
import { breadcrumbs, graph, itemList, person, portraitImage, webPage, website } from './schema.js';
import { sectionIntro } from './section-intro.js';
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
  return html`<a class="project-card" href="${projectPath(project, lang)}" data-project="${project.slug}"${accentStyle(project) ? html` style="${accentStyle(project)}"` : ''}><div class="card-media" style="${coverTransition(project)}${project.coverPosition ? `;--cover-position:${project.coverPosition}` : ''}">${picture(project.cover, { alt: name, sizes, priority })}${hover}</div><div class="card-caption"><h3>${name}</h3><span class="card-year">${project.year}</span></div><p>${cardKind(project, lang)}</p></a>`;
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

/**
 * @param {'en'|'es'} lang
 * @param {object} data
 * @param {object[]} data.projects  Active projects, newest first.
 * @param {number} [data.archived]  How many earlier projects live in the archive.
 */
export function homePage(lang, { projects, archived = 0 }) {
  const t = CONTENT[lang].home;
  return layout({
    lang,
    page: 'home',
    title: t.title,
    description: t.description,
    schema: schema(lang, projects),
    // Cards are plain links to the case studies; the transition between them is a View Transition (site.css).
    body: html`${sectionIntro(lang, t.heading, html`${t.lead} <strong>${t.available}</strong>`)}
<div class="work-heading"><h2>${t.workTitle}<span class="work-count" data-count="${String(projects.length).padStart(2, '0')}" aria-hidden="true"></span></h2><span>${t.workOrder}</span></div>
<section class="project-grid project-grid--editorial" aria-label="${t.gridLabel}" data-cursor-label="${t.viewProject}">${projects.map((p, i) => projectCard(p, lang, { priority: i === 0 }))}</section>
${archived ? html`<p class="archive-link"><a class="more-button" href="${ARCHIVE_PAGE[lang]}">${t.archive} <span aria-hidden="true">→</span></a></p>` : ''}
<section class="home-closing" aria-labelledby="closing-title"><h2 id="closing-title">${t.contactTitle}</h2><div><p>${t.contactText}</p><p class="home-closing-links"><a class="enquiry-button" href="${CONTACT_PAGE[lang]}">${JOURNEY[lang].shortCta} <span aria-hidden="true">→</span></a><a href="${lang === 'es' ? '/cv/' : '/resume/'}">${CONTENT[lang].about.cvLink}</a></p></div></section>
`,
  });
}
