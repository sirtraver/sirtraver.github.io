// schema.org JSON-LD builders shared by every page.
import { ORIGIN, PERSON_ID, PORTRAIT, PORTRAIT_CROPS, SOCIAL, WEBSITE_ID } from '../config.js';
import { CONTENT, PAGES, ROLE } from '../content.js';


export const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes });

export const person = (lang) => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Javier Traver',
  alternateName: ['SIRTRAVER', 'sirtraver'],
  url: `${ORIGIN}/`,
  image: [PORTRAIT, ...PORTRAIT_CROPS].map(({ path, width, height }) => ({
    '@type': 'ImageObject',
    contentUrl: ORIGIN + path,
    url: ORIGIN + path,
    width,
    height,
    caption: CONTENT[lang].personCaption,
  })),
  jobTitle: ROLE,
  description: `${ROLE} · Madrid, Spain. Visual identity, marketing, advertising and practical AI for creative work.`,
  homeLocation: { '@type': 'Place', name: 'Madrid, Spain' },
  knowsAbout: ['Graphic design', 'Visual identity', 'Branding', 'Typography', 'Marketing', 'Advertising', 'Digital resources', 'Artificial intelligence'],
  sameAs: [SOCIAL.behance, SOCIAL.threads, SOCIAL.instagram, SOCIAL.gumroad, SOCIAL.linkedin],
});

export const website = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${ORIGIN}/`,
  name: 'sirtraver',
  alternateName: ['Javier Traver'],
  inLanguage: ['en', 'es'],
  publisher: { '@id': PERSON_ID },
});

export const webPage = ({ type, path, lang, name, description, ...extra }) => ({
  '@type': type,
  '@id': `${ORIGIN}${path}#page`,
  url: ORIGIN + path,
  name,
  description,
  inLanguage: lang,
  isPartOf: { '@id': WEBSITE_ID },
  about: { '@id': PERSON_ID },
  ...extra,
});

/** @param {Array<[name: string, path: string]>} trail */
export const breadcrumbs = (lang, trail = []) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['sirtraver', PAGES.home[lang]], ...trail].map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: ORIGIN + path,
  })),
});

export const itemList = (name, items) => ({
  '@type': 'ItemList',
  name,
  itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item })),
});

/** The profile photo as the page's main image (search result thumbnail). */
export const portraitImage = (lang, id) => ({
  '@type': 'ImageObject',
  '@id': id,
  contentUrl: ORIGIN + PORTRAIT.path,
  url: ORIGIN + PORTRAIT.path,
  name: 'Javier Traver (sirtraver)',
  caption: CONTENT[lang].about.portraitAlt,
  width: PORTRAIT.width,
  height: PORTRAIT.height,
  representativeOfPage: true,
  about: { '@id': PERSON_ID },
  creator: { '@id': PERSON_ID },
  creditText: 'Javier Traver',
  copyrightNotice: '© Javier Traver',
});
