import { ORIGIN, PERSON_ID } from '../config.js';
import { hasLogo, themedLogo } from '../brand.js';
import { ARCHIVE_PAGE, CONTACT_PAGE, CONTENT, PAGES, projectName, projectPath } from '../content.js';
import { absoluteUrl, assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { largestUrl, picture } from '../lib/picture.js';
import { layout } from './layout.js';
import { breadcrumbs, graph, itemList, person, portraitImage, webPage, website } from './schema.js';
import { themeStyle } from './project.js';

const imageId = (project) => `${absoluteUrl('/')}#project-image-${project.slug}`;

const kind = (project, lang) => `${CONTENT[lang].categories[project.category] ?? project.category}${project.conceptual ? `, ${CONTENT[lang].project.conceptual.toLowerCase()}` : ''}`;

// Silent loops cut from the published spots; they play only while on screen (site.js).
const LOOPS = { oye: '16 / 9', brasa: '16 / 9', colorsplash: '16 / 9', solfa: '4 / 5', kudake: '4 / 5' };

export function projectCard(project, lang, { span = '', sizes = '(max-width: 700px) calc(100vw - 32px), 50vw', loop = false } = {}) {
  const name = projectName(project, lang);
  const film = loop && LOOPS[project.slug] ? html`<video class="card-loop" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" data-src="${assetUrl(`/video/loops/${project.slug}.mp4`)}"></video>` : '';
  return html`<a class="project-card ${span}${project.theme?.mono ? ' project-card--mono' : ''}" href="${projectPath(project, lang)}" data-project="${project.slug}" style="${themeStyle(project)}"><div class="card-media">${picture(project.cover, { alt: `${name} — Javier Traver`, sizes })}${film}</div><h3>${name}</h3><p>${project.line[lang] || project.intro[lang]}</p><p class="card-kind">${kind(project, lang)}</p></a>`;
}

// The sampler: every brand as a strip of its own colour with its logo. It doubles as an index.
function sampler(projects, lang, label) {
  return html`<nav class="sampler" aria-label="${label}">${projects.map((project, i) => html`<a href="${projectPath(project, lang)}" style="${themeStyle(project)};--i:${i}" aria-label="${projectName(project, lang)}">${project.cover ? html`<span class="sampler-photo">${picture(project.cover, { alt: '', sizes: '(max-width: 900px) 50vw, 34vw' })}</span>` : ''}${hasLogo(project.slug) ? themedLogo(project) : html`<strong>${projectName(project, lang)}</strong>`}</a>`)}</nav>`;
}

function abilities(projects, lang, t) {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  return html`<section class="abilities"><h2>${t.abilitiesTitle}</h2><dl>${t.abilities.map(([name, slugs]) => html`<div><dt>${name}</dt><dd>${slugs.map((slug) => bySlug.get(slug)).filter(Boolean).map((p) => html`<a href="${projectPath(p, lang)}">${projectName(p, lang)}</a> `)}</dd></div>`)}</dl></section>`;
}

// Editorial edit of the grid: full rows and uneven pairs, in portfolio order.
const SPANS = ['span-full', 'span-7', 'span-5', 'span-5', 'span-7', 'span-full', 'span-5', 'span-7', 'span-7', 'span-5'];
const WIDTH = { full: '100vw', 7: '58vw', 5: '42vw' };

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
 * @param {object[]} data.projects  Active projects, in portfolio order.
 * @param {object[]} [data.archived]  Earlier projects, linked from the discipline index.
 */
export function homePage(lang, { projects, archived = [] }) {
  const t = CONTENT[lang].home;
  return layout({
    lang,
    page: 'home',
    bodyClass: 'page-home',
    title: t.title,
    description: t.description,
    schema: schema(lang, projects),
    body: html`<section class="home-hero"><h1>${t.heading}</h1><div><p>${t.lead}</p><p class="home-available">${t.available}</p></div></section>
${sampler(projects, lang, t.samplerLabel)}
<section class="home-work" aria-labelledby="work-title">
<header><h2 id="work-title">${t.workTitle}</h2><p>${t.workNote}</p><button type="button" class="motion-toggle" data-motion hidden data-pause="${t.pause}" data-resume="${t.resume}">${t.pause}</button></header>
<div class="project-grid">${projects.map((p, i) => {
      const span = SPANS[i % SPANS.length];
      return projectCard(p, lang, { span, loop: span !== 'span-full', sizes: `(max-width: 700px) calc(100vw - 32px), ${WIDTH[span.slice(5)]}` });
    })}</div>
${archived.length ? html`<p class="archive-link"><a class="text-link" href="${ARCHIVE_PAGE[lang]}">${t.archive}</a></p>` : ''}
</section>
${abilities([...projects, ...archived], lang, t)}
<section class="home-contact"><h2>${t.contactTitle}</h2><p>${t.contactText}</p><p class="contact-links"><a class="button" href="${CONTACT_PAGE[lang]}">${t.contactCta}</a><a class="text-link" href="${lang === 'es' ? '/cv/' : '/resume/'}">${CONTENT[lang].about.cvLink}</a></p></section>
`,
  });
}
