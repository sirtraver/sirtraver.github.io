import { CONTENT } from '../content.js';
import { html } from '../lib/html.js';

// What a main page passes to layout() to sit on the shared frame.
export const WIDE = { mainClass: 'wide-main', styles: ['/assets/page.css'] };

/** Title on the left and up to two lines on the right, in the same place on every main page (public/assets/page.css). */
export function pageIntro(heading, first, second = '') {
  return html`<section class="page-intro"><h1>${heading}</h1><div>${first && html`<p>${first}</p>`}${second && html`<p>${second}</p>`}</div></section>`;
}

// Verifiable facts only (they repeat what About and the CV already say).
export function trustStrip(lang) {
  const { label, items } = CONTENT[lang].trust;
  return html`<ul class="trust-strip" aria-label="${label}">${items.map((item) => html`<li>${item}</li>`)}</ul>`;
}
