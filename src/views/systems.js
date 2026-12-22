// Live brand systems: one small working demonstration per project, inside its case study.
// They share one mechanism (site.js): buttons with data-set="n" write data-state on the section, and CSS
// does the rest. Each one explains a rule of that brand; none of them needs sound or JavaScript to be read.
import { projectLogo, sirtraverLogo } from '../brand.js';
import { assetUrl } from '../lib/assets.js';
import { html } from '../lib/html.js';
import { picture } from '../lib/picture.js';

const pick = (lang, es, en) => (lang === 'es' ? es : en);
const setter = (index, label, className = '') => html`<button type="button" class="${className}" data-set="${index}" aria-pressed="${index === 0 ? 'true' : 'false'}">${label}</button>`;
const shell = (slug, title, body, { note = '', attributes = '' } = {}) => html`<section class="system system--${slug}" data-system="${slug}" data-state="0" aria-label="${title}"${attributes}>${body}${note ? html`<p class="system-note">${note}</p>` : ''}</section>`;
const images = (project) => project.systemFiles.map((file) => project.images.find((image) => image.file === file));

// remilgo: mark each dinner and the next box is worked out from what was left on the plates.
const PLATES = [[0, 0, 1, 0, 0, 0, 0], [1, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 0, 1], [1, 2, 1, 1, 2, 1, 1], [2, 2, 1, 2, 2, 2, 2], [0, 1, 1, 0, 1, 0, 0]];
function remilgo(project, lang) {
  const states = pick(lang, ['Plato limpio', 'Lo probó', 'Ni lo olió'], ['Clean plate', 'Tried it', 'Didn’t even sniff it']);
  const recipe = pick(lang, 'Receta', 'Recipe');
  const dinner = pick(lang, 'cena', 'dinner');
  return shell('remilgo', pick(lang, 'El mes de Mishi, en vivo', 'Mishi’s month, live'), html`<div class="mishi" data-states="${JSON.stringify(states)}" data-out="${pick(lang, 'La receta {n} sale de la caja.', 'Recipe {n} leaves the box.')}" data-all="${pick(lang, 'Las seis recetas se quedan.', 'All six recipes stay.')}">
  <div class="mishi-copy"><h2>${pick(lang, 'Toca un plato. La caja cambia.', 'Tap a plate. The box changes.')}</h2><p>${pick(lang, 'Cada fila es una receta y cada columna, una cena. Las doce tarrinas de la caja siguiente se reparten según lo que quedó en el plato.', 'Each row is a recipe and each column a dinner. The twelve pots in the next box are shared out according to what was left on the plate.')}</p>
  <ul class="mishi-key">${states.map((name, i) => html`<li><span class="plate" data-plate="${i}"></span>${name}</li>`)}</ul></div>
  <div class="mishi-board">${PLATES.map((row, r) => html`<div class="mishi-row"><span class="pot pot-${r + 1}">0${r + 1}</span>${row.map((value, c) => html`<button type="button" class="plate" data-plate="${value}" data-label="${recipe} 0${r + 1}, ${dinner} ${c + 1}" aria-label="${recipe} 0${r + 1}, ${dinner} ${c + 1}: ${states[value]}"></button>`)}</div>`)}</div>
  <div class="mishi-box"><h3>${pick(lang, 'La caja siguiente', 'The next box')}</h3><div class="mishi-pots" aria-hidden="true">${Array.from({ length: 12 }, () => html`<span class="pot"></span>`)}</div><p role="status"></p></div>
</div>`);
}

function oye(project, lang) {
  const [stone, charcoal, sand] = images(project);
  const names = pick(lang, ['Piedra', 'Carbón', 'Arena'], ['Stone', 'Charcoal', 'Sand']);
  return shell('oye', pick(lang, 'OYE en tres colores', 'OYE in three colours'), html`<div class="pebble">
  ${[stone, charcoal, sand].map((image, i) => html`<div class="pebble-photo" data-for="${i}">${picture(image, { alt: image.caption[lang], sizes: '(max-width: 800px) 90vw, 560px' })}</div>`)}
  <button type="button" class="pebble-button" data-play="oye" aria-label="${pick(lang, 'Pulsar el botón de OYE', 'Press the OYE button')}"></button></div>
<div class="system-copy"><h2>${pick(lang, 'Un botón. Púlsalo.', 'One button. Press it.')}</h2><p>${pick(lang, 'El color vive solo en el botón y en la base. Todo lo demás es piedra, y por eso el botón se encuentra sin instrucciones.', 'Colour lives only in the button and the base. Everything else is stone, which is why the button needs no instructions.')}</p>
<div class="system-options" role="group" aria-label="${pick(lang, 'Color', 'Colour')}">${names.map((name, i) => setter(i, html`<span class="dot"></span>${name}`))}</div></div>`);
}

function brasa(project, lang) {
  const levels = pick(lang,
    [['Chispa', 'Jalapeño y mango. Suave.', 'Pica, pero poco.'], ['Llama', 'Chile rojo ahumado. Media.', 'Pica, pero bien.'], ['Incendio', 'Habanero y ajo negro. Fuerte.', 'Pica. Punto.']],
    [['Chispa', 'Jalapeño and mango. Mild.', 'Hot, just a bit.'], ['Llama', 'Smoked red chilli. Medium.', 'Hot, properly.'], ['Incendio', 'Habanero and black garlic. Strong.', 'Hot. Full stop.']]);
  return shell('brasa', pick(lang, 'Los tres niveles de BRASA', 'The three BRASA levels'), html`<div class="heat-photos">${images(project).map((image, i) => html`<div data-for="${i}">${picture(image, { alt: image.caption[lang], sizes: '(max-width: 800px) 100vw, 50vw' })}</div>`)}</div>
<div class="heat-copy">${levels.map(([name, recipe, phrase], i) => html`<div data-for="${i}"><h2>${phrase}</h2><p>${name}. ${recipe}</p></div>`)}</div>
<div class="heat-dots" role="group" aria-label="${pick(lang, 'Nivel de picante', 'Heat level')}">${levels.map(([name], i) => html`<button type="button" data-set="${i}" aria-pressed="${i === 0}" aria-label="${name}"></button>`)}</div>`,
  { note: pick(lang, 'Un punto pica poco, tres pican mucho. Tócalos.', 'One dot is mild, three are serious. Tap them.') });
}

function solfa(project, lang) {
  const notes = pick(lang, [['Do', 'Limón'], ['Re', 'Pomelo'], ['Mi', 'Mandarina']], [['Do', 'Lemon'], ['Re', 'Grapefruit'], ['Mi', 'Tangerine']]);
  return shell('solfa', pick(lang, 'La escala de SOLFA', 'The SOLFA scale'), html`<div class="sun" aria-hidden="true"></div>
<div class="system-copy"><h2>${pick(lang, 'Toca una lata y sube el sol.', 'Tap a can, turn up the sun.')}</h2><p>${pick(lang, 'Tres sabores, tres notas. El círculo es el sol del logotipo, el sello de la lata y, a la vez, la nota.', 'Three flavours, three notes. The circle is the sun in the logo, the mark on the can and also the note.')}</p></div>
<div class="cans" role="group" aria-label="${pick(lang, 'Sabores', 'Flavours')}">${images(project).map((image, i) => html`<button type="button" data-set="${i}" data-play="solfa-${i}" aria-pressed="${i === 0}">${picture(image, { alt: image.caption[lang], sizes: '(max-width: 800px) 28vw, 230px' })}<span><strong>${notes[i][0]}</strong> ${notes[i][1]}</span></button>`)}</div>`);
}

function kudake(project, lang) {
  return shell('kudake', pick(lang, 'El sello de KUDAKE! en vivo', 'The KUDAKE! stamp, live'), html`<div class="paper" data-stamp="${assetUrl('/assets/logos/kudake-kanji.webp')}"></div>
<div class="system-copy"><h2>${pick(lang, 'Aplástala.', 'Smash it.')}</h2><p>${pick(lang, 'Toca el papel para estampar. El patrón del envoltorio es esto: el mismo grito repetido hasta que ya no hace falta leerlo.', 'Tap the paper to stamp it. The wrapping pattern is just this: the same shout repeated until you no longer need to read it.')}</p>
<div class="system-options"><button type="button" data-stamp-one>${pick(lang, 'Estampar', 'Stamp')}</button><button type="button" data-stamp-clear>${pick(lang, 'Papel limpio', 'Clean paper')}</button></div></div>`);
}

function flamenco(project, lang) {
  const names = pick(lang, ['Retícula', 'Lunares', 'Círculo'], ['Grid', 'Polka dots', 'Circle']);
  return shell('flamenco-urbano', pick(lang, 'El punto como sistema', 'The dot as a system'), html`<div class="compas" aria-hidden="true">${Array.from({ length: 72 }, (_, i) => html`<i style="--c:${i % 12};--r:${Math.floor(i / 12)}"></i>`)}<b></b></div>
<div class="system-copy"><h2>${pick(lang, 'Un punto que cambia de tamaño y ya es otra cosa.', 'A dot that changes size and becomes something else.')}</h2><p>${pick(lang, 'Pequeño es una retícula. Mediano, el lunar de un vestido. Solo y enorme, el sol de un cartel en Shinjuku.', 'Small, it is a grid. Medium, the polka dot of a dress. Alone and huge, the sun on a billboard in Shinjuku.')}</p>
<div class="system-options" role="group" aria-label="${pick(lang, 'Escala del punto', 'Dot scale')}">${names.map((name, i) => setter(i, name))}</div></div>`);
}

const PLAYS = [['El caballero de Olmedo', 'Lope de Vega'], ['La vengadora de las mujeres', 'Lope de Vega'], ['Timón de Atenas', 'William Shakespeare'], ['El retablo de las maravillas', 'Miguel de Cervantes']];
function olmedo(project, lang) {
  return shell('olmedo-clasico', pick(lang, 'Los cuatro carteles', 'The four posters'), html`<div class="programme"><h2>${pick(lang, 'Cuatro obras, una programación.', 'Four plays, one programme.')}</h2><div class="programme-list" role="group" aria-label="${pick(lang, 'Obras', 'Plays')}">${PLAYS.map(([title, author], i) => html`<button type="button" data-set="${i}" data-hover aria-pressed="${i === 0}"><span lang="es">${title}</span> <small>${author}</small></button>`)}</div></div>
<div class="posters">${images(project).map((image, i) => html`<div data-for="${i}">${picture(image, { alt: image.caption[lang], sizes: '(max-width: 800px) 90vw, 560px' })}</div>`)}</div>`);
}

function colorsplash(project, lang) {
  const names = pick(lang, ['Cian', 'Magenta', 'Amarillo', 'Negro'], ['Cyan', 'Magenta', 'Yellow', 'Black']);
  return shell('colorsplash', pick(lang, 'Cuatro colores para una habitación', 'Four colours for one room'), html`<div class="rooms">${images(project).map((image, i) => html`<div data-for="${i}">${picture(image, { alt: image.caption[lang], sizes: '(max-width: 800px) 100vw, 66vw' })}</div>`)}</div>
<div class="system-copy">${projectLogo('colorsplash-cs')}<h2>${pick(lang, 'Elige uno y pinta.', 'Pick one and paint.')}</h2><p>${pick(lang, 'Un color por pieza, sin medias tintas. La misma habitación cambia de carácter con cada bote.', 'One colour per piece, no half measures. The same room changes character with every tin.')}</p>
<div class="tins" role="group" aria-label="${pick(lang, 'Color de pared', 'Wall colour')}">${names.map((name, i) => html`<button type="button" data-set="${i}" aria-pressed="${i === 0}"><span></span>${name}</button>`)}</div></div>`);
}

function oasis(project, lang) {
  return shell('autoescuela-oasis', pick(lang, 'La placa L', 'The L plate'), html`<button type="button" class="l-plate" data-toggle aria-pressed="false" aria-label="${pick(lang, 'Quitar la L', 'Remove the L plate')}"><svg viewBox="0 0 300 400" aria-hidden="true"><rect width="300" height="400" rx="26" fill="#fff"/><rect x="12" y="12" width="276" height="376" rx="17" fill="#00875f"/><path d="M84 66h54v218h90v50H84z" fill="#fff"/><g fill="#0c5c44"><circle cx="34" cy="34" r="7"/><circle cx="266" cy="34" r="7"/><circle cx="34" cy="366" r="7"/><circle cx="266" cy="366" r="7"/></g></svg></button>
<div class="system-copy"><div data-for="0"><h2>${pick(lang, 'Sin drama.', 'No drama.')}</h2><p>${pick(lang, 'La marca acompaña mientras aprendes: tono tranquilo, menta y nada de señales. Toca la L cuando estés listo.', 'The brand keeps you company while you learn: a calm tone, mint green and no road signs. Tap the L when you’re ready.')}</p></div><div data-for="1"><h2>${pick(lang, 'Con carnet.', 'Licence in hand.')}</h2><p>${pick(lang, 'Y se despide cuando ya no hace falta. La campaña son esas dos frases, en ese orden.', 'And it says goodbye when it’s no longer needed. The campaign is those two lines, in that order.')}</p></div></div>`);
}

function sirtraver(project, lang) {
  return shell('sirtraver', pick(lang, 'Versiones del logotipo', 'Logo versions'), html`<div class="versions">${[pick(lang, 'Positiva', 'Positive'), pick(lang, 'Negativa', 'Negative'), pick(lang, 'Gris', 'Grey')].map((name, i) => html`<figure class="version-${i}">${sirtraverLogo()}<figcaption>${name}</figcaption></figure>`)}</div>`);
}

const SYSTEMS = { remilgo, oye, brasa, solfa, kudake, 'flamenco-urbano': flamenco, 'olmedo-clasico': olmedo, colorsplash, 'autoescuela-oasis': oasis, sirtraver };
// sirtraver's versions already are its board, so it needs no second demonstration.
export const brandSystem = (project, lang) => (project.slug !== 'sirtraver' && SYSTEMS[project.slug] ? SYSTEMS[project.slug](project, lang) : '');
