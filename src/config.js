// Site-wide constants. Changing the domain means reviewing ORIGIN and ALIAS_HOSTS.

export const ORIGIN = 'https://sirtraver.com';
export const CANONICAL_HOST = 'sirtraver.com';
export const ALIAS_HOSTS = ['www.sirtraver.com', 'sirtraver.sirtraver.chatgpt.site'];

export const PERSON_ID = `${ORIGIN}/#javier-traver`;
export const WEBSITE_ID = `${ORIGIN}/#website`;

export const SOCIAL = {
  threads: 'https://www.threads.com/@sirtraver',
  instagram: 'https://www.instagram.com/sirtraver/',
  linkedin: 'https://www.linkedin.com/in/javiertravervillanueva/',
  email: 'mailto:javier.traver.v@me.com',
  behance: 'https://www.behance.net/javiertraver',
  gumroad: 'https://sirtraver.gumroad.com/',
};

export const SITE_VERIFICATION = {
  google: 'h50TjR0Mi-KEnbFt8Qvtsz0dIloNvjxe96qSXdxZ4OE',
  bing: '1A002FAE7CDBA5C294D5741CA26ADD83',
};

// Default preview for search results and shares: the profile photo, so Google shows the face next to sirtraver.com.
export const SHARE_IMAGE = { path: '/assets/javier-traver-sirtraver-1200x630.jpg', width: 1200, height: 630 };
// Profile photo: the large file is the one search engines and social previews get; the page shows the small one on narrow screens.
export const PORTRAIT = { path: '/assets/javier-traver-sirtraver.jpg', width: 1200, height: 1200, small: '/assets/javier-traver-sirtraver-600.jpg', smallWidth: 600 };
// The same photo cropped to 4:3 and 1.91:1: Google asks for several aspect ratios of a page's main image.
export const PORTRAIT_CROPS = [
  { path: '/assets/javier-traver-sirtraver-1200x900.jpg', width: 1200, height: 900 },
  { path: '/assets/javier-traver-sirtraver-1200x630.jpg', width: 1200, height: 630 },
];

// Hosts allowed for remote images (Gumroad product thumbnails).
export const GUMROAD_IMAGE_HOSTS = ['public-files.gumroad.com', 'gumroad-public-storage.s3.amazonaws.com'];

// Public identifiers for optional integrations. They are not secrets (they appear in every
// page), so they live here and reach every deploy without a .env file. Empty = switched off.
// Umami Cloud: Settings → Websites → Edit → Website ID.
export const ANALYTICS = { src: 'https://cloud.umami.is/script.js', websiteId: '74c5feb9-cae7-4f0b-9873-f3d5b108967d' };
// Brevo: Contacts → Forms → (form) → Share → embed code, the <form action="…sibforms.com/serve/…"> URL.
// Switched off 2026-11-12: Brevo suspended sending on the new account. Empty = the Resources
// form falls back to Web3Forms (WEB3FORMS_ACCESS_KEY in .env), which emails each sign-up.
export const NEWSLETTER_FORM = '';

// Website owner, shown in the legal notice. Empty fields are not displayed.
export const LEGAL = {
  holder: 'Javier Traver',
  taxId: '51114178J',
  address: 'Calle de Claudio Coello 24, 28001 Madrid',
  email: 'javier.traver.v@me.com',
  updated: { en: '15 November 2026', es: '15 de noviembre de 2026' },
};
