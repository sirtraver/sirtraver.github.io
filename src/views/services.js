// Services: three ways to work together, without prices or packs (budgets are quoted from the brief).
import { CONTACT_PAGE, CONTENT, PAGES, projectName, projectPath } from '../content.js';
import { themedLogo } from '../brand.js';
import { html } from '../lib/html.js';
import { themeStyle } from './project.js';
import { layout } from './layout.js';
import { sectionIntro } from './section-intro.js';
import { breadcrumbs, graph, person, webPage, website } from './schema.js';

/**
 * @param {'en'|'es'} lang
 * @param {object[]} projects  Active projects; examples link to those that exist.
 */
export function servicesPage(lang, projects) {
  const t = CONTENT[lang].services;
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  return layout({
    lang,
    page: 'services',
    title: t.title,
    description: t.description,
    schema: graph(
      person(lang),
      website(),
      webPage({ type: 'WebPage', path: PAGES.services[lang], lang, name: t.title, description: t.description }),
      breadcrumbs(lang, [[t.heading, PAGES.services[lang]]]),
    ),
    body: html`${sectionIntro(lang, t.heading, t.lead)}
<div class="services">${t.offers.map((offer) => {
      const examples = offer.examples.map((slug) => bySlug.get(slug)).filter(Boolean);
      return html`<section class="service"><h2>${offer.name}</h2>
  <div class="service-text"><p>${offer.problem}</p><p class="service-who">${t.labels.who}: ${offer.who.charAt(0).toLowerCase()}${offer.who.slice(1)}</p><ul>${offer.deliverables.map((item) => html`<li>${item}</li>`)}</ul></div>
  ${examples.length ? html`<div class="service-examples">${examples.map((p) => html`<a href="${projectPath(p, lang)}" style="${themeStyle(p)}" aria-label="${projectName(p, lang)}">${themedLogo(p)}</a>`)}</div>` : ''}</section>`;
    })}</div>
<section class="service-process"><h2>${t.processTitle}</h2><ol>${t.process.map(([name, text]) => html`<li><h3>${name}</h3><p>${text}</p></li>`)}</ol></section>
<section class="home-contact"><h2>${CONTENT[lang].home.contactTitle}</h2><p>${t.ctaNote}</p><p class="contact-links"><a class="button" href="${CONTACT_PAGE[lang]}">${CONTENT[lang].home.contactCta}</a></p></section>`,
  });
}
