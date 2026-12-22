import { ORIGIN, PORTRAIT } from '../config.js';
import { CONTACT_PAGE, LANGUAGES, PAGES, projectName, projectPath } from '../content.js';
import { absoluteUrl } from '../lib/assets.js';
import { escape } from '../lib/html.js';
import { largestUrl } from '../lib/picture.js';
import { ARTICLES, ARTICLES_PAGE, articlePaths } from '../articles.js';

/**
 * @param {object[]} projects  Every published project.
 * lastmod is only written when it is known: search engines ignore it if every page claims the day of the build.
 */
export function sitemap(projects) {
  const newest = projects.map((p) => p.updated).filter(Boolean).sort().at(-1) ?? '';
  const images = {
    home: projects.map((p) => absoluteUrl(largestUrl(p.cover))),
    resources: [],
    services: [],
    about: [ORIGIN + PORTRAIT.path],
  };

  // Only images hosted on this domain are listed.
  // Spots of a project, in the language of the page that shows them.
  const filmTag = (project, lang) => project.film ? `<video:video><video:thumbnail_loc>${escape(absoluteUrl(project.film.poster))}</video:thumbnail_loc><video:title>${escape(`${projectName(project, lang)} · ${project.film.caption[lang]}`)}</video:title><video:description>${escape(project.film.alt[lang])}</video:description><video:content_loc>${escape(absoluteUrl(project.film.src))}</video:content_loc><video:duration>${project.film.duration}</video:duration><video:publication_date>${project.film.date}</video:publication_date></video:video>` : '';
  const videoTags = (project, lang) => filmTag(project, lang) + project.videos.map((video) => `<video:video><video:thumbnail_loc>${escape(absoluteUrl(largestUrl(video.poster)))}</video:thumbnail_loc><video:title>${escape(`${projectName(project, lang)} · ${video.title?.[lang] || `Spot ${video.aspect}`}`)}</video:title><video:description>${escape(video.caption[lang])}</video:description><video:content_loc>${escape(absoluteUrl(video.src))}</video:content_loc><video:duration>${video.duration}</video:duration><video:publication_date>${video.date}</video:publication_date></video:video>`).join('');

  const entry = (paths, lang, pictures, videos = '', updated = '') => {
    pictures = pictures.filter((src) => src.startsWith(`${ORIGIN}/`));
    const alternates = [...LANGUAGES.map((code) => [code, paths[code]]), ['x-default', paths.en]]
      .map(([code, path]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${ORIGIN + path}"/>`)
      .join('');
    const imageTags = pictures.map((src) => `<image:image><image:loc>${escape(src)}</image:loc></image:image>`).join('');
    return `<url><loc>${ORIGIN + paths[lang]}</loc>${updated ? `<lastmod>${updated}</lastmod>` : ''}${alternates}${imageTags}${videos}</url>`;
  };

  const urls = LANGUAGES.flatMap((lang) => [
    ...Object.keys(PAGES).map((page) => entry(PAGES[page], lang, images[page], '', page === 'home' ? newest : '')),
    entry(CONTACT_PAGE, lang, []),
    entry(ARTICLES_PAGE, lang, []),
    ...ARTICLES.map((article) => entry(articlePaths(article), lang, article.images?.cover ? [ORIGIN + article.images.cover.src] : [], '', article.date)),
    ...projects.map((project) =>
      entry(
        { en: projectPath(project, 'en'), es: projectPath(project, 'es') },
        lang,
        [...new Set([absoluteUrl(largestUrl(project.cover)), ...project.images.filter((image) => !image.lang || image.lang === lang).map((image) => absoluteUrl(largestUrl(image)))])],
        videoTags(project, lang),
        project.updated,
      ),
    ),
  ]);

  urls.push(...LANGUAGES.map(lang => entry({ en: '/resume/', es: '/cv/' }, lang, [])));

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

// A focused image sitemap makes each cover discoverable alongside its own project,
// instead of identifying all covers only with the portfolio landing page.
export function coverSitemap(projects) {
  const entries = projects.map(project => {
    const alternates = LANGUAGES.map(lang => `<xhtml:link rel="alternate" hreflang="${lang}" href="${ORIGIN + projectPath(project, lang)}"/>`).join('');
    return `<url><loc>${ORIGIN + projectPath(project, 'es')}</loc>${project.updated ? `<lastmod>${project.updated}</lastmod>` : ''}${alternates}<image:image><image:loc>${escape(absoluteUrl(largestUrl(project.cover)))}</image:loc></image:image></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>\n`;
}
