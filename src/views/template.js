// The master template: every case study has the same parts in the same order, and only its material and colours
// change. project.json → template lists the files; content/projects/PLANTILLA-MAESTRA.md says what to produce.
//   1. Reel          the project film (until it exists, the cover holds its place), name and one line
//   2. Identity      logo, versions, colour and type on one board, then the brand's own system
//   3. Applications  rows of one, two or three pictures, never cropped
//   4. Campaign      the same rows, then the spots
//   5. Data sheet    the only long text of the page: challenge, idea, what was made, and the facts
import { projectLogo } from '../brand.js';
import { html } from '../lib/html.js';
import { largestUrl, picture } from '../lib/picture.js';
import { brandSystem } from './systems.js';

const FULL = '100vw';

export const galleryAlt = (image, index, total, name, lang, imageAlt) => {
  const caption = image.caption[lang];
  return caption ? `${name} · ${caption} — Javier Traver` : imageAlt(name, index + 1, total);
};

/** Black or white text, whichever reads better on a flat colour. */
export function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}

/** Part 1. Video files keep one plain address: search engines compare it with the metadata and the sitemap.
 * Project film: muted loop with pause and sound. Without one, the interactive piece or the cover. */
export function reel(project, lang, t, name) {
  const { film, piece } = project;
  if (film) return html`<div class="reel"><video muted loop playsinline preload="metadata" poster="${film.poster}" aria-label="${film.alt[lang]}" width="1920" height="1080" data-reel>${film.small ? html`<source src="${film.small}" type="video/mp4" media="(max-width: 700px)">` : ''}<source src="${film.src}" type="video/mp4"></video><div class="reel-controls"><button type="button" data-reel-play data-play="${t.reelPlay}" data-pause="${t.reelPause}">${t.reelPlay}</button><button type="button" data-reel-sound data-on="${t.reelMute}" data-off="${t.reelSound}">${t.reelSound}</button></div></div>`;
  if (piece) return html`<div class="reel reel--piece"><iframe src="${piece.src}?lang=${lang}" title="${piece.title[lang]}" allowfullscreen></iframe></div>`;
  return html`<div class="reel reel--cover"${project.coverPosition ? html` style="--cover:${project.coverPosition}"` : ''}>${picture(project.cover, { alt: project.coverAlt[lang] || `${name} — Javier Traver`, sizes: FULL, priority: true })}</div>`;
}

function videoFigure(video, lang) {
  const [w, h] = video.aspect.split(':');
  const caption = video.caption[lang];
  return html`<figure class="spot" style="--r:${(w / h).toFixed(3)}"><video controls playsinline preload="none" poster="${largestUrl(video.poster)}" aria-label="${caption}" width="${w * 80}" height="${h * 80}"><source src="${video.src}" type="video/mp4"></video></figure>`;
}

const part = (id, title, content) => html`<section class="part part--${id}" aria-labelledby="part-${id}"><h2 id="part-${id}">${title}</h2>${content}</section>`;

/** Parts 2 to 4. */
export function parts(project, lang, t, name) {
  const { template = {}, palette, film } = project;
  const byFile = new Map(project.images.map((image, index) => [image.file, { image, index }]));
  const pick = (ref) => byFile.get(typeof ref === 'string' ? ref : ref[lang]);
  const row = (refs) => {
    const items = refs.map(pick);
    const ratios = items.map(({ image }) => image.width / image.height);
    const shape = ratios.every((r) => r < 1.1) ? 'tall' : 'wide';
    const total = ratios.reduce((a, b) => a + b, 0);
    return html`<div class="row row--${refs.length} row--${shape}"${refs.length > 2 && shape === 'tall' ? html` tabindex="0" role="group" aria-label="${name}"` : ''}>${items.map(({ image, index }, i) => html`<figure style="--r:${ratios[i].toFixed(3)}">${picture(image, { alt: galleryAlt(image, index, project.images.length, name, lang, t.imageAlt), sizes: refs.length === 1 ? FULL : `(max-width: 700px) ${shape === 'wide' ? 'calc(100vw - 32px)' : '60vw'}, ${Math.round((ratios[i] / total) * 100)}vw` })}</figure>`)}</div>`;
  };
  const rows = (list = []) => list.map(row);

  const board = [
    template.logoImage ? html`<div class="board-logo board-logo--image">${picture(pick(template.logoImage).image, { alt: `${name}, ${t.logo}`, sizes: '66vw' })}</div>` : '',
    ...(template.logo ?? []).map(({ background, colors, plate, image }, i) => image ? html`<div class="board-version board-version--image">${picture(project.logoImages[image], { alt: project.logoImages[image].caption[lang], sizes: '34vw' })}</div>` : html`<div class="${i === 0 ? 'board-logo' : 'board-version'}" style="background:${background};color:${inkOn(background)}"${i === 0 ? html` role="img" aria-label="${name}, ${t.logo}"` : ''}><div class="${i === 0 ? 'guides' : 'plain'}">${projectLogo(project.slug, colors, '', plate)}</div></div>`),
    palette.length ? html`<ul class="board-palette" aria-label="${t.palette}">${palette.map((swatch) => html`<li style="--swatch:${swatch.hex};--ink-on:${inkOn(swatch.hex)};flex-grow:${swatch.share || 20}"><strong>${swatch.name[lang]}</strong><span>${swatch.hex}</span></li>`)}</ul>` : '',
    project.typographyImage ? html`<div class="board-type" style="background:${project.typographyImage.color}">${picture(project.typographyImage, { alt: project.typographyImage.caption[lang], sizes: '34vw' })}</div>` : '',
  ].filter(Boolean);
  const versions = Math.max(0, (template.logo?.length ?? 0) - 1);
  const system = brandSystem(project, lang);
  const spots = project.videos.length ? html`<div class="spots">${project.videos.map((video) => videoFigure(video, lang))}</div>` : '';
  const cover = html`<div class="row row--1"><figure>${picture(project.cover, { alt: project.coverAlt[lang] || `${name} — Javier Traver`, sizes: FULL })}</figure></div>`;

  if (template.series) return part('series', t.series, rows(template.series));
  return [
    board.length ? part('identity', t.identity, [html`<div class="board board--v${versions}${project.typographyImage ? ' board--type' : ''}">${board}</div>`, rows(template.identity), system ? html`<div class="live">${system}</div>` : '']) : '',
    part('applications', t.applications, [rows(template.opening), film || project.piece ? cover : '', rows(template.applications)]),
    template.campaign?.length || spots ? part('campaign', t.campaign, [rows(template.campaign), spots]) : '',
  ];
}

/** Part 5. */
export function dataSheet(project, category, lang, t) {
  const facts = [
    [t.client, project.client],
    [t.kind, project.conceptual ? t.conceptual : ''],
    [t.year, String(project.year)],
    [t.discipline, category],
    [t.role, project.role[lang]],
    [t.deliverables, project.deliverables[lang].join(', ')],
    [t.typefaces, (project.template?.typography ?? []).join(', ')],
    [t.tools, project.tools.join(', ')],
  ].filter(([, value]) => value);
  return part('sheet', t.sheet, html`<div class="sheet-texts">${project.caseStudy.map(({ title, text }) => html`<div><h3>${title[lang]}</h3><p>${text[lang]}</p></div>`)}</div><dl>${facts.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>${project.conceptual ? html`<p class="sheet-note">${project.result[lang]} ${t.simulated}</p>` : ''}`);
}
