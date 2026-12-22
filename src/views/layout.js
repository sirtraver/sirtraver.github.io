// Document shell shared by all pages: <head> metadata, header, footer.
import { ARTICLES_PAGE } from '../articles.js';
import { CANONICAL_HOST, ORIGIN, SHARE_IMAGE, SITE_VERIFICATION, SOCIAL } from '../config.js';
import { CONTACT_PAGE, CONTENT, LANGUAGES, PAGES } from '../content.js';
import { assetUrl } from '../lib/assets.js';
import { html, jsonLd } from '../lib/html.js';
import { LEGAL_CONTENT, LEGAL_PAGES } from '../legal.js';
import { runtime } from '../lib/runtime.js';
import { sirtraverLogo } from '../brand.js';
const menuLabel = { es: { open: 'Menú', close: 'Cerrar' }, en: { open: 'Menu', close: 'Close' } };

function header(lang, page, alternates) {
  const t = CONTENT[lang];
  const links = [['home', PAGES.home], ['services', PAGES.services], ['about', PAGES.about]];
  return html`<header class="site-header">
  <a class="brand" href="${PAGES.home[lang]}" aria-label="${t.brandLabel}">${sirtraverLogo()}</a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu" data-open="${menuLabel[lang].open}" data-close="${menuLabel[lang].close}">${menuLabel[lang].open}</button>
  <div class="site-menu" id="site-menu">
  <nav aria-label="${t.mainNavLabel}">${links.map(([key, paths]) => html`<a href="${paths[lang]}"${key === page ? html` aria-current="page"` : ''}>${t.nav[key]}</a>`)}</nav>
  <a class="header-contact" href="${CONTACT_PAGE[lang]}">${t.nav.contact}</a>
  <div class="language-links" role="group" aria-label="${t.languageLabel}">${[...LANGUAGES].reverse().map((code) => html`<a href="${alternates[code]}" lang="${code}" hreflang="${code}" aria-label="${code.toUpperCase()} · ${CONTENT[code].switchToThisLanguage}"${code === lang ? html` aria-current="true"` : ''}>${code.toUpperCase()}</a>`)}</div>
  </div>
</header>`;
}

function footer(lang, page) {
  const t = CONTENT[lang];
  const current = (key) => (page === key ? html` aria-current="page"` : '');
  return html`<footer class="site-footer">
  <p class="footer-who">${t.footerRole}<br>${t.about.location}</p>
  <nav aria-label="${t.footerNavLabel}"><a href="${ARTICLES_PAGE[lang]}"${current('articles')}>${t.nav.articles}</a><a href="${PAGES.resources[lang]}"${current('resources')}>${t.nav.resources}</a><a href="${LEGAL_PAGES.legal[lang]}">${LEGAL_CONTENT[lang].footer.legal}</a><a href="${LEGAL_PAGES.privacy[lang]}">${LEGAL_CONTENT[lang].footer.privacy}</a></nav>
  <nav aria-label="${t.socialLabel}">${[['LinkedIn', SOCIAL.linkedin], ['Behance', SOCIAL.behance], ['Instagram', SOCIAL.instagram]].map(([name, url]) => html`<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`)}<a href="${SOCIAL.email}">${SOCIAL.email.replace('mailto:', '')}</a></nav>
  <p class="footer-year">© ${new Date().getUTCFullYear()} sirtraver</p>
</footer>`;
}

/**
 * @param {object} options
 * @param {'en'|'es'} options.lang
 * @param {'home'|'resources'|'about'|null} options.page  Navigation section ('services' is linked from the footer); null for the 404.
 * @param {{en: string, es: string}} [options.alternates]  Paths of this page per language (defaults to the section).
 * @param {{url: string, width?: number, height?: number, alt: string}} [options.shareImage]  Social preview image.
 * @param {boolean} [options.canonicalPage]  false for pages without a canonical URL (404).
 * @param {string} options.title
 * @param {string} options.description
 * @param {object} [options.schema]   JSON-LD graph.
 * @param {Array<{src: string, data?: object}>} [options.scripts]
 * @param {boolean} [options.noindex]
 * @param {string} [options.mainClass]
 * @param {string} [options.bodyClass]
 * @param {string} [options.bodyStyle]  Theme colours of a case study.
 * @param {*} options.body
 */
export function layout({ lang, page, alternates, title, description, shareImage, schema, scripts = [], styles = [], noindex = false, mainClass, bodyClass = '', bodyStyle = '', body }) {
  const t = CONTENT[lang];
  const paths = alternates ?? (page ? PAGES[page] : null);
  const canonical = paths && !noindex ? ORIGIN + paths[lang] : null;
  const image = shareImage ?? { url: ORIGIN + SHARE_IMAGE.path, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: t.shareImageAlt };

  return html`<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${/--field:(#\w+)/.exec(bodyStyle)?.[1] ?? '#ffffff'}">
<title>${title}</title>
${description ? html`<meta name="description" content="${description}">` : ''}
<meta name="robots" content="${noindex ? 'noindex' : 'index,follow,max-image-preview:large'}">
${canonical
  ? html`<link rel="canonical" href="${canonical}">
${LANGUAGES.map((code) => html`<link rel="alternate" hreflang="${code}" href="${ORIGIN + paths[code]}">\n`)}<link rel="alternate" hreflang="x-default" href="${ORIGIN + paths.en}">`
  : ''}
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" sizes="32x32" href="${assetUrl('/assets/favicon-32.png')}">
<link rel="icon" type="image/png" sizes="96x96" href="${assetUrl('/assets/favicon-96.png')}">
<link rel="icon" type="image/png" sizes="192x192" href="${assetUrl('/assets/favicon-192.png')}">
<link rel="apple-touch-icon" sizes="180x180" href="${assetUrl('/assets/apple-touch-icon.png')}">
<link rel="manifest" href="${assetUrl('/site.webmanifest')}">
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-display-500.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${assetUrl('/assets/site.css')}">
${styles.map(src => html`<link rel="stylesheet" href="${assetUrl(src)}">`)}
${canonical
  ? html`<meta property="og:type" content="${alternates ? 'article' : 'website'}">
<meta property="og:site_name" content="sirtraver">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image.url}">
${image.width ? html`<meta property="og:image:width" content="${image.width}">
<meta property="og:image:height" content="${image.height}">
` : ''}<meta property="og:image:alt" content="${image.alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image.url}">
<meta name="twitter:image:alt" content="${image.alt}">`
  : ''}
${page === 'home' && !alternates
  ? html`<meta name="google-site-verification" content="${SITE_VERIFICATION.google}">
<meta name="msvalidate.01" content="${SITE_VERIFICATION.bing}">`
  : ''}
${schema ? jsonLd(schema) : ''}
${runtime().analytics ? html`<script defer src="${runtime().analytics.src}" data-website-id="${runtime().analytics.websiteId}" data-domains="${CANONICAL_HOST}"></script>
<script defer src="${assetUrl('/assets/track.js')}"></script>` : ''}
<script src="${assetUrl('/assets/language.js')}"></script>
${[{ src: '/assets/site.js' }, ...scripts].map(
  ({ src, data = {} }) =>
    html`<script defer src="${assetUrl(src)}"${Object.entries(data).map(([key, value]) => html` data-${key}="${value}"`)}></script>\n`,
)}</head>
<body${bodyClass ? html` class="${bodyClass}"` : ''}${bodyStyle ? html` style="${bodyStyle}"` : ''}>
<a class="skip" href="#main">${t.skip}</a>
${header(lang, page, paths ?? PAGES.home)}
<main id="main"${mainClass ? html` class="${mainClass}"` : ''}>
${body}
</main>
${footer(lang, page)}
</body>
</html>
`;
}
