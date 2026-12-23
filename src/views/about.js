import { ORIGIN, PERSON_ID, PORTRAIT } from '../config.js';
import { ARTICLES, ARTICLES_PAGE, articlePath } from '../articles.js';
import { CONTACT_PAGE, CONTENT, PAGES } from '../content.js';
import { assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { JOURNEY } from './journey.js';
import { layout } from './layout.js';
import { WIDE } from './section-intro.js';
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
  return layout({
    lang,
    page: 'about',
    ...WIDE,
    styles: [...WIDE.styles, '/assets/about.css'],
    title: t.title,
    description: t.description,
    shareImage: { url: ORIGIN + PORTRAIT.path, width: PORTRAIT.width, height: PORTRAIT.height, alt: t.portraitAlt },
    schema: schema(lang),
    // The shared intro (page.css), with the portrait beside the name: title and text keep their place on phones.
    body: html`<section class="page-intro about-intro"><h1>${t.heading}</h1><div><p>${t.role}</p><p>${t.intro}</p></div>
  <img class="about-portrait" src="${assetUrl(PORTRAIT.path)}" srcset="${assetUrl(PORTRAIT.small)} ${PORTRAIT.smallWidth}w, ${assetUrl(PORTRAIT.path)} ${PORTRAIT.width}w" sizes="(max-width: 700px) 112px, (max-width: 1440px) 25vw, 335px" alt="${t.portraitAlt}" width="${PORTRAIT.width}" height="${PORTRAIT.height}" fetchpriority="high">
  <div class="about-copy"><h2>${t.positionTitle[0]}<br>${t.positionTitle[1]}</h2><p>${t.bio}</p></div>
  <div class="about-actions">
    ${socialIcons(lang, 'profile-social')}
    <!-- curriculum:access --><a class="profile-cv-link" href="${lang === 'es' ? '/cv/' : '/resume/'}">${t.cvLink}<span aria-hidden="true">↗</span></a><!-- /curriculum:access -->
  </div>
</section>
<article class="about-page">
  <section class="about-method" aria-labelledby="about-method">
    <div class="about-method-intro"><div><h2 id="about-method">${t.method.heading}</h2><p>${t.method.lead}</p></div><a class="method-link" href="${PAGES.services[lang]}">${t.method.link} <span aria-hidden="true">→</span></a></div>
    <ol class="method-steps">${t.method.steps.map(([name, text], i) => html`<li><span class="method-index" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${name}</h3><p>${text}</p></li>`)}</ol>
  </section>
  <section class="about-blog" aria-labelledby="about-blog">
    <div class="about-method-intro"><div><h2 id="about-blog">${t.blog.heading}</h2><p>${t.blog.lead}</p></div><a class="method-link" href="${ARTICLES_PAGE[lang]}">${t.blog.link} <span aria-hidden="true">→</span></a></div>
    ${ARTICLES.slice(0, 3).map((article) => html`<a class="about-post" href="${articlePath(article, lang)}"><img src="${assetUrl(article.images.cover.src)}" alt="${article.images.cover.alt[lang]}" width="${article.images.cover.width}" height="${article.images.cover.height}" loading="lazy" decoding="async"><div><h3>${article[lang].title}</h3><p>${article[lang].description}</p></div></a>`)}
  </section>
  <section class="about-contact" aria-labelledby="about-contact"><h2 id="about-contact">${t.contact.title}</h2><p>${t.contact.text}</p><p class="about-contact-links"><a class="pill" href="${CONTACT_PAGE[lang]}">${JOURNEY[lang].shortCta}</a><a class="pill pill--light" href="${lang === 'es' ? '/cv/' : '/resume/'}">${t.cvLink}</a></p></section>
</article>`,
  });
}
