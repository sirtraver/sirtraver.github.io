// Case study scenes. Each project.json lists its own sequence, so no two cases share the same edit.
import { assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { largestUrl, picture } from '../lib/picture.js';
import { brandSystem } from './systems.js';

const FULL = '100vw';
const WIDE = '(max-width: 700px) calc(100vw - 32px), calc(100vw - 80px)';

// Long description for Google Images: project, what the picture shows and the author.
export const galleryAlt = (image, index, total, name, lang, imageAlt) => {
  const caption = image.caption[lang]?.replace(/\.$/, '');
  return caption ? `${name} · ${caption} — Javier Traver` : imageAlt(name, index + 1, total);
};

export function videoFigure(video, lang, { film = false } = {}) {
  const [w, h] = video.aspect.split(':');
  const caption = video.caption[lang];
  return html`<figure class="spot${film ? ' film' : ''}" style="--r:${(w / h).toFixed(3)}"><video controls playsinline preload="none" poster="${largestUrl(video.poster)}" aria-label="${caption}" width="${w * 80}" height="${h * 80}"><source src="${assetUrl(video.src)}" type="video/mp4"></video>${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

const forLangFiles = (project, lang) => project.images.filter((image) => !image.lang || image.lang === lang).map((image) => image.file);

export function renderScenes(project, lang, t, name) {
  const byFile = new Map(project.images.map((image, index) => [image.file, { image, index }]));
  const ratio = (ref) => { const { image } = byFile.get(typeof ref === 'string' ? ref : ref[lang]); return image.width / image.height; };
  const show = (ref, sizes, caption = false) => {
    const { image, index } = byFile.get(typeof ref === 'string' ? ref : ref[lang]);
    return html`<figure style="--r:${(image.width / image.height).toFixed(3)}">${picture(image, { alt: galleryAlt(image, index, project.images.length, name, lang, t.imageAlt), sizes })}${caption && image.caption[lang] ? html`<figcaption>${image.caption[lang]}</figcaption>` : ''}</figure>`;
  };
  const scene = {
    cover: () => html`<div class="scene scene-cover"${project.theme?.coverPosition ? html` style="--cover:${project.theme.coverPosition}"` : ''}>${picture(project.cover, { alt: `${name} — Javier Traver`, sizes: FULL })}</div>${project.film ? html`<div class="scene scene-spots">${videoFigure(project.film, lang, { film: true })}</div>` : ''}`,
    text: (s) => html`<section class="scene scene-text"><h2>${s.title[lang]}</h2><p>${s.text[lang]}</p></section>`,
    statement: (s) => html`<section class="scene scene-statement"><h2>${s.title[lang]}</h2>${s.text ? html`<p>${s.text[lang]}</p>` : ''}</section>`,
    image: (s) => html`<div class="scene ${s.bleed ? 'scene-bleed' : 'scene-image'}${s.keep ? ' scene-keep' : ''}">${show(s.file, s.bleed ? FULL : WIDE)}</div>`,
    row: (s) => html`<div class="scene scene-row scene-row--${s.files.length}${s.files.length > 2 && s.files.every((file) => ratio(file) < 1.1) ? ' scene-row--strip' : ''}"${s.files.length > 2 && s.files.every((file) => ratio(file) < 1.1) ? html` tabindex="0" role="group" aria-label="${name}"` : ''}>${s.files.map((file) => show(file, `(max-width: 700px) calc(100vw - 32px), ${Math.round(100 / s.files.length)}vw`, true))}</div>`,
    split: (s) => html`<section class="scene scene-split${s.stack ? ' scene-split--stack' : ''}"><div><h2>${s.title[lang]}</h2><p>${s.text[lang]}</p></div>${show(s.file, s.stack ? WIDE : '(max-width: 700px) calc(100vw - 32px), 58vw')}</section>`,
    routes: (s) => html`<section class="scene scene-routes"><h2>${s.title[lang]}</h2><ol>${s.items.map((item) => html`<li class="${item.chosen ? 'is-chosen' : 'is-discarded'}">${show(item.file, '(max-width: 700px) calc(100vw - 32px), 30vw')}<h3>${item.name[lang]} <span>${item.chosen ? t.chosen : t.discarded}</span></h3><p>${item.text[lang]}</p><p class="route-why">${item.why[lang]}</p></li>`)}</ol></section>`,
    voice: (s) => html`<section class="scene scene-voice"><h2>${s.title[lang]}</h2><table><thead><tr><th scope="col">${t.voiceCase}</th><th scope="col">${t.voiceYes}</th><th scope="col">${t.voiceNo}</th></tr></thead><tbody>${s.rows.map(([when, yes, no]) => html`<tr><th scope="row">${when[lang]}</th><td>${yes[lang]}</td><td><s>${no[lang]}</s></td></tr>`)}</tbody></table></section>`,
    system: () => brandSystem(project, lang),
    spots: (s) => (s.title
      ? html`<section class="scene scene-spots scene-spots--text"><div><h2>${s.title[lang]}</h2><p>${s.text[lang]}</p></div>${project.videos.map((video) => videoFigure(video, lang))}</section>`
      : html`<div class="scene scene-spots">${project.videos.map((video) => videoFigure(video, lang))}</div>`),
    piece: () => (project.piece ? html`<figure class="scene scene-piece"><iframe src="${project.piece.src}?lang=${lang}" title="${project.piece.title[lang]}" loading="lazy" allowfullscreen></iframe>${project.piece.caption[lang] ? html`<figcaption>${project.piece.caption[lang]}</figcaption>` : ''}</figure>` : ''),
    palette: () => html`<ul class="scene scene-palette" aria-label="${t.palette}">${project.palette.map((swatch) => html`<li style="--swatch:${swatch.hex};--ink-on:${inkOn(swatch.hex)};flex-grow:${swatch.share || 20}"><strong>${swatch.name[lang]}</strong><span>${swatch.hex}</span></li>`)}</ul>`,
  };
  // A new project without its own edit still gets a page: cover, introduction and every image.
  const fallback = [{ type: 'cover' }, ...forLangFiles(project, lang).map((file) => ({ type: 'image', file })), ...(project.videos.length ? [{ type: 'spots' }] : [])];
  return (project.scenes.length ? project.scenes : fallback).map((s) => scene[s.type](s));
}

/** Black or white text, whichever reads better on a flat colour. */
export function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}
