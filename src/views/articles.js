// Articles: the index and each article, in both languages.
import { PERSON_ID } from '../config.js';
import { ARTICLES, ARTICLES_COPY, ARTICLES_PAGE, articlePath, articlePaths } from '../articles.js';
import { CONTACT_PAGE, PAGES, projectName, projectPath } from '../content.js';
import { absoluteUrl, assetUrl } from '../lib/assets.js';
import { assets } from '../generated/assets.js';
import { html } from '../lib/html.js';
import { picture } from '../lib/picture.js';
import { layout } from './layout.js';
import { WIDE, pageIntro } from './section-intro.js';
import { breadcrumbs, graph, itemList, person, webPage, website } from './schema.js';

// An image is shown only once its file is in public/ (posts can be published before their images).
const readyImage = (article, key) => {
  const image = article.images?.[key];
  return image && assets[image.src] ? image : null;
};

const figure = (image, lang, priority = false) => html`<figure class="article-figure"><img src="${assetUrl(image.src)}" alt="${image.alt[lang]}" width="${image.width}" height="${image.height}" style="background-color:${image.color ?? "#ecebe7"}" ${priority ? html`fetchpriority="high"` : html`loading="lazy"`} decoding="async"></figure>`;

const readingMinutes = (a) => {
  const words = [a.lead, ...a.sections.flatMap(([, paragraphs]) => paragraphs)].join(' ').split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
};

// Same card as the portfolio grid (home.js projectCard): cover 3:2, title, date on the right, tag below.
// Without a second image for the hover, the cover zooms in slightly (.card-zoom in site.css).
const CARD_SIZES = '(max-width: 700px) calc(100vw - 32px), (max-width: 1360px) calc(50vw - 60px), 620px';
function articleCard(article, lang, priority) {
  const t = ARTICLES_COPY[lang];
  const a = article[lang];
  const cover = readyImage(article, 'cover');
  const media = cover ? html`<span class="card-zoom">${picture({ src: assetUrl(cover.src), width: cover.width, height: cover.height, color: cover.color ?? '#ecebe7' }, { alt: a.title, sizes: CARD_SIZES, priority })}</span>` : html`<span class="card-zoom card-empty" aria-hidden="true"></span>`;
  return html`<a class="project-card article-card" href="${articlePath(article, lang)}" data-project="post-${article.key}"><div class="card-media">${media}</div><div class="card-caption"><h3>${a.title}</h3><span class="card-year"><time datetime="${article.date}">${t.shortDate(article.date)}</time></span></div><p>${article.tag?.[lang] ?? t.heading}</p></a>`;
}

export function articlesIndex(lang) {
  const t = ARTICLES_COPY[lang];
  return layout({
    lang,
    page: 'articles',
    ...WIDE,
    alternates: ARTICLES_PAGE,
    title: t.title,
    description: t.description,
    schema: graph(
      person(lang),
      website(),
      webPage({ type: 'CollectionPage', path: ARTICLES_PAGE[lang], lang, name: t.title, description: t.description }),
      breadcrumbs(lang, [[t.heading, ARTICLES_PAGE[lang]]]),
      itemList(t.heading, ARTICLES.map((a) => ({ '@type': 'Article', headline: a[lang].title, url: absoluteUrl(articlePath(a, lang)) }))),
    ),
    body: html`${pageIntro(t.heading, t.lead)}
<section class="project-grid project-grid--editorial article-grid" aria-label="${t.gridLabel}" data-cursor-label="${t.read}">${ARTICLES.map((a, i) => articleCard(a, lang, i === 0))}</section>`,
  });
}

/** @param {object[]} projects  Active projects; related links only for those that exist. */
export function articlePage(article, lang, projects) {
  const t = ARTICLES_COPY[lang];
  const a = article[lang];
  const path = articlePath(article, lang);
  const cover = readyImage(article, 'cover');
  const related = article.projects.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  return layout({
    lang,
    page: 'article',
    alternates: articlePaths(article),
    ...(cover ? { shareImage: { url: absoluteUrl(cover.src), width: cover.width, height: cover.height, alt: cover.alt[lang] } } : {}),
    title: `${a.title} | sirtraver`,
    description: a.description,
    schema: graph(
      person(lang),
      website(),
      webPage({ type: 'WebPage', path, lang, name: a.title, description: a.description, mainEntity: { '@id': `${absoluteUrl(path)}#article` } }),
      {
        '@type': 'Article',
        '@id': `${absoluteUrl(path)}#article`,
        headline: a.title,
        description: a.description,
        inLanguage: lang,
        ...(cover ? { image: absoluteUrl(cover.src) } : {}),
        datePublished: article.date,
        dateModified: article.date,
        author: { '@id': PERSON_ID },
        publisher: { '@id': PERSON_ID },
        mainEntityOfPage: absoluteUrl(path),
      },
      breadcrumbs(lang, [[t.heading, ARTICLES_PAGE[lang]], [a.title, path]]),
    ),
    body: html`<article class="article-page">
  <p class="article-back"><a href="${ARTICLES_PAGE[lang]}">${t.back}</a></p>
  <header>
    ${article.tag ? html`<p class="article-tag">${article.tag[lang]}</p>` : ''}
    <h1>${a.title}</h1>
    <p class="article-meta">${t.author} · <time datetime="${article.date}">${t.date(article.date)}</time> · ${t.minutes(readingMinutes(a))}</p>
  </header>
  ${cover ? figure(cover, lang, true) : ''}
  <p class="article-lead">${a.lead}</p>
  ${a.sections.map(([heading, paragraphs, imageKey]) => {
    const image = imageKey ? readyImage(article, imageKey) : null;
    return html`<section><h2>${heading}</h2>${image ? figure(image, lang) : ''}${paragraphs.map((text) => html`<p>${text}</p>`)}</section>`;
  })}
  ${article.sources?.length ? html`<section class="article-sources"><h2>${t.sources}</h2><ol>${article.sources.map((source) => html`<li>${source.text}${source.url ? html` <a href="${source.url}" target="_blank" rel="noopener">${new URL(source.url).hostname.replace(/^www\./, '')}</a>` : ''}</li>`)}</ol></section>` : ''}
  ${a.note ? html`<p class="article-note">${a.note}</p>` : ''}
  ${related.length ? html`<aside class="article-related"><h2>${t.related}</h2><ul>${related.map((p) => html`<li><a href="${projectPath(p, lang)}">${projectName(p, lang)}</a></li>`)}</ul></aside>` : ''}
  ${article.cta === false ? '' : html`<aside class="article-cta">
    <h2>${t.ctaTitle}</h2>
    <p><a class="more-button" href="${CONTACT_PAGE[lang]}">${t.contact} <span aria-hidden="true">→</span></a> <a class="method-link" href="${PAGES.services[lang]}">${t.services}</a></p>
  </aside>`}
</article>`,
  });
}
