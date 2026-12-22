import { ORIGIN, PERSON_ID, PORTRAIT } from '../config.js';
import { CONTACT_PAGE, CONTENT, PAGES } from '../content.js';
import { about } from '../generated/content.js';
import { assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { layout } from './layout.js';
import { breadcrumbs, graph, person, portraitImage, webPage, website } from './schema.js';
import { socialIcons } from './social.js';

const PORTRAIT_ID = `${ORIGIN}${PAGES.about.en}#portrait`;

function schema(lang) {
  const t = CONTENT[lang].about;
  return graph(
    person(lang),
    website(),
    webPage({
      type: 'ProfilePage',
      path: PAGES.about[lang],
      lang,
      name: t.title,
      description: t.description,
      primaryImageOfPage: { '@id': PORTRAIT_ID },
      mainEntity: { '@id': PERSON_ID },
    }),
    breadcrumbs(lang, [[t.breadcrumb, PAGES.about[lang]]]),
    portraitImage(lang, PORTRAIT_ID),
  );
}

export function aboutPage(lang) {
  const t = CONTENT[lang].about;
  const { resume } = about;
  const entry = (item) => html`<li><span>${item.period[lang]}</span><strong>${(item.role ?? item.title)[lang]}</strong><em>${item.organization ?? item.institution}</em>${item.description ? html`<p>${item.description[lang]}</p>` : ''}</li>`;
  return layout({
    lang,
    page: 'about',
    title: t.title,
    description: t.description,
    shareImage: { url: ORIGIN + PORTRAIT.path, width: PORTRAIT.width, height: PORTRAIT.height, alt: t.portraitAlt },
    schema: schema(lang),
    body: html`<article class="about">
  <header class="about-head"><h1>${t.heading}</h1>
    <img src="${assetUrl(PORTRAIT.small)}" srcset="${assetUrl(PORTRAIT.small)} ${PORTRAIT.smallWidth}w, ${assetUrl(PORTRAIT.path)} ${PORTRAIT.width}w" sizes="(max-width: 700px) 60vw, 34vw" alt="${t.portraitAlt}" width="${PORTRAIT.width}" height="${PORTRAIT.height}" fetchpriority="high">
    <div class="about-copy"><p>${t.lead}</p><p>${t.bio}</p>
    <p class="contact-links"><!-- curriculum:access --><a class="button profile-cv-link" href="${lang === 'es' ? '/cv/' : '/resume/'}">${t.cvLink}</a><!-- /curriculum:access --><a class="text-link" href="${CONTACT_PAGE[lang]}">${t.contactLink}</a><a class="text-link" href="${PAGES.services[lang]}">${t.servicesLink}</a></p></div>
  </header>
  <section class="about-ai"><h2>${t.aiTitle}</h2><p>${t.ai}</p></section>
  <section class="about-resume">
    <div><h2>${t.experience}</h2><ul class="timeline">${resume.experience.map(entry)}</ul></div>
    <div><h2>${t.education}</h2><ul class="timeline">${resume.education.map(entry)}</ul></div>
    <dl><div><dt>${t.skills}</dt><dd>${resume.skills[lang].join(', ')}</dd></div><div><dt>${t.tools}</dt><dd>${resume.tools.join(', ')}</dd></div><div><dt>${t.languages}</dt><dd>${t.native}${resume.languages.map((item) => html`<br>${item.name[lang]}, ${item.level}`)}</dd></div></dl>
  </section>
  ${socialIcons(lang, 'profile-social')}
</article>`,
  });
}
