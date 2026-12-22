// Case study scenes. Each project.json lists its own sequence, so no two cases share the same edit.
// Every scene lives in a panel; on scroll each panel pins and the next one slides up over it (case.css, case.js).
import { hasLogo, themedLogo } from '../brand.js';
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

export const panel = (content, className = '', style = '') => html`<div class="panel ${className}"${style ? html` style="${style}"` : ''}><div class="panel-in">${content}</div></div>`;

/**
 * The space at the top of every case, reserved for its showreel (project.json → film): muted loop, with pause and
 * sound buttons. Until there is one, the interactive piece, the logo or the cover holds the same space.
 */
export function showreel(project, lang, t, name) {
  const { film, piece } = project;
  if (film) {
    const [w, h] = film.aspect.split(':');
    return html`<div class="reel" style="--reel:${w}/${h}"><video muted loop playsinline preload="metadata" poster="${largestUrl(film.poster)}" aria-label="${film.caption[lang]}" width="${w * 80}" height="${h * 80}" data-reel><source src="${assetUrl(film.src)}" type="video/mp4"></video><div class="reel-controls"><button type="button" data-reel-play data-play="${t.reelPlay}" data-pause="${t.reelPause}">${t.reelPlay}</button><button type="button" data-reel-sound data-on="${t.reelMute}" data-off="${t.reelSound}">${t.reelSound}</button></div></div>`;
  }
  if (piece) return html`<div class="reel reel--piece"><iframe src="${piece.src}?lang=${lang}" title="${piece.title[lang]}" allowfullscreen></iframe></div>`;
  if (hasLogo(project.slug)) return html`<div class="reel reel--logo">${themedLogo(project, 'opening-logo')}</div>`;
  return html`<div class="reel reel--cover">${picture(project.cover, { alt: `${name} — Javier Traver`, sizes: FULL, priority: true })}</div>`;
}

export function videoFigure(video, lang) {
  const [w, h] = video.aspect.split(':');
  const caption = video.caption[lang];
  return html`<figure class="spot" style="--r:${(w / h).toFixed(3)}"><video controls playsinline preload="none" poster="${largestUrl(video.poster)}" aria-label="${caption}" width="${w * 80}" height="${h * 80}"><source src="${assetUrl(video.src)}" type="video/mp4"></video>${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

const forLangFiles = (project, lang) => project.images.filter((image) => !image.lang || image.lang === lang).map((image) => image.file);

export function renderScenes(project, lang, t, name) {
  const byFile = new Map(project.images.map((image, index) => [image.file, { image, index }]));
  const ratio = (ref) => { const { image } = byFile.get(typeof ref === 'string' ? ref : ref[lang]); return image.width / image.height; };
  const show = (ref, sizes, caption = false) => {
    const { image, index } = byFile.get(typeof ref === 'string' ? ref : ref[lang]);
    return html`<figure style="--r:${(image.width / image.height).toFixed(3)}">${picture(image, { alt: galleryAlt(image, index, project.images.length, name, lang, t.imageAlt), sizes })}${caption && image.caption[lang] ? html`<figcaption>${image.caption[lang]}</figcaption>` : ''}</figure>`;
  };
  // The spot that already plays at the top is not repeated below.
  const spots = project.videos.filter((video) => video.src !== project.film?.src);
  const scene = {
    cover: () => html`<div class="scene scene-cover"${project.theme?.coverPosition ? html` style="--cover:${project.theme.coverPosition}"` : ''}>${picture(project.cover, { alt: `${name} — Javier Traver`, sizes: FULL })}</div>`,
    text: (s) => html`<section class="scene scene-text"><h2>${s.title[lang]}</h2><p>${s.text[lang]}</p></section>`,
    statement: (s) => html`<section class="scene scene-statement"><h2>${s.title[lang]}</h2>${s.text ? html`<p>${s.text[lang]}</p>` : ''}</section>`,
    image: (s) => html`<div class="scene ${s.bleed ? 'scene-bleed' : 'scene-image'}${s.keep ? ' scene-keep' : ''}">${show(s.file, s.bleed ? FULL : WIDE)}</div>`,
    row: (s) => html`<div class="scene scene-row scene-row--${s.files.length}${s.files.length > 2 && s.files.every((file) => ratio(file) < 1.1) ? ' scene-row--strip' : ''}"${s.files.length > 2 && s.files.every((file) => ratio(file) < 1.1) ? html` tabindex="0" role="group" aria-label="${name}"` : ''}>${s.files.map((file) => show(file, `(max-width: 700px) calc(100vw - 32px), ${Math.round(100 / s.files.length)}vw`, true))}</div>`,
    split: (s) => html`<section class="scene scene-split${s.stack ? ' scene-split--stack' : ''}"><div><h2>${s.title[lang]}</h2><p>${s.text[lang]}</p></div>${show(s.file, s.stack ? WIDE : '(max-width: 700px) calc(100vw - 32px), 58vw')}</section>`,
    voice: (s) => html`<section class="scene scene-voice"><h2>${s.title[lang]}</h2><dl>${s.rows.map(([when, line]) => html`<div><dt>${when[lang]}</dt><dd>${line[lang]}</dd></div>`)}</dl></section>`,
    system: () => brandSystem(project, lang),
    spots: (s) => (s.title
      ? html`<section class="scene scene-spots scene-spots--text"><div><h2>${s.title[lang]}</h2><p>${s.text[lang]}</p></div>${spots.map((video) => videoFigure(video, lang))}</section>`
      : html`<div class="scene scene-spots">${spots.map((video) => videoFigure(video, lang))}</div>`),
    palette: () => html`<ul class="scene scene-palette" aria-label="${t.palette}">${project.palette.map((swatch) => html`<li style="--swatch:${swatch.hex};--ink-on:${inkOn(swatch.hex)};flex-grow:${swatch.share || 20}"><strong>${swatch.name[lang]}</strong><span>${swatch.hex}</span></li>`)}</ul>`,
  };
  // A new project without its own edit still gets a page: cover, introduction and every image.
  const fallback = [{ type: 'cover' }, ...forLangFiles(project, lang).map((file) => ({ type: 'image', file })), ...(project.videos.length ? [{ type: 'spots' }] : [])];
  const inReel = (s) => s.type === 'piece' || (s.type === 'cover' && !project.film && !project.piece && !hasLogo(project.slug)) || (s.type === 'spots' && !spots.length);
  const list = (project.scenes.length ? project.scenes : fallback).filter((s) => !inReel(s));
  // Rows and contained images that follow each other share one panel; everything else has its own.
  const quiet = (s) => s && (s.type === 'row' || s.type === 'split' || (s.type === 'image' && !s.bleed));
  const groups = [];
  list.forEach((s, i) => (quiet(s) && quiet(list[i - 1]) ? groups.at(-1).push(s) : groups.push([s])));
  return groups.map((group) => panel(group.map((s) => scene[s.type](s)), `panel--${group.length > 1 ? 'group' : `${group[0].type}${group[0].bleed ? ' panel--bleed' : ''}`}`));
}

/** Black or white text, whichever reads better on a flat colour. */
export function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}
