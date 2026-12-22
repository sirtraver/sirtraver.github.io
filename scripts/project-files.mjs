// One folder is the complete input for one project. No central project registry.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECTS_DIR = fileURLToPath(new URL('../content/projects/', import.meta.url));
const IMAGE_FILE = /\.(jpe?g|png|webp|avif)$/i;
const CATEGORIES = ['Visual identity', 'Visual design'];
const optionalJson = async (file) => {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw new Error(`${file}: ${error.message}`); }
};

export function projectFile(folder, relative) {
  if (typeof relative !== 'string' || path.isAbsolute(relative)) throw new Error(`${folder}: image paths must be relative`);
  const resolved = path.resolve(folder, relative);
  if (!resolved.startsWith(path.resolve(folder) + path.sep) || !IMAGE_FILE.test(relative)) {
    throw new Error(`${folder}: invalid image path ${relative}`);
  }
  return resolved;
}

export async function projectFolders(projectsDir = PROJECTS_DIR) {
  return (await fs.readdir(projectsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !/^[._]/.test(entry.name))
    .map((entry) => entry.name).sort();
}

export async function readProjectDefinition(slug, projectsDir = PROJECTS_DIR) {
  const folder = path.join(projectsDir, slug);
  const file = path.join(folder, 'project.json');
  const data = await optionalJson(file);
  const fail = (message) => { throw new Error(`${file}: ${message}`); };
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail('falta project.json con los datos del proyecto');
  if (data.draft === true) return null; // Drafts need not have all their files yet.
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('usa un nombre de carpeta en minúsculas y con guiones');
  if (typeof data.name !== 'string' || !data.name.trim()) fail('falta name (nombre del proyecto)');
  if (!CATEGORIES.includes(data.category)) fail(`category debe ser ${CATEGORIES.join(' o ')}`);
  if (data.conceptual !== undefined && typeof data.conceptual !== 'boolean') fail('conceptual debe ser true o false');
  if (data.tools !== undefined && (!Array.isArray(data.tools) || data.tools.some(tool => typeof tool !== 'string' || !tool.trim()))) fail('tools debe ser una lista de nombres de herramientas');
  if (data.portfolioOrder !== undefined && (!Number.isInteger(data.portfolioOrder) || data.portfolioOrder < 1)) fail('portfolioOrder debe ser un entero positivo');
  if (data.caseStudy !== undefined && (!Array.isArray(data.caseStudy) || data.caseStudy.some(section => !['en', 'es'].every(lang => typeof section?.title?.[lang] === 'string' && typeof section?.text?.[lang] === 'string')))) fail('caseStudy debe contener title y text en español e inglés');
  if (data.designDetails !== undefined && (!Array.isArray(data.designDetails) || data.designDetails.some(section => !['en', 'es'].every(lang => typeof section?.title?.[lang] === 'string' && typeof section?.text?.[lang] === 'string')))) fail('designDetails debe contener title y text en español e inglés');
  if (data.paletteNote !== undefined && !['en', 'es'].every(lang => typeof data.paletteNote?.[lang] === 'string')) fail('paletteNote debe contener texto en español e inglés');
  if (data.palette !== undefined && (!Array.isArray(data.palette) || data.palette.some(swatch => !/^#[0-9a-f]{6}$/i.test(swatch?.hex ?? '') || !['en', 'es'].every(lang => typeof swatch?.name?.[lang] === 'string')))) fail('palette debe ser una lista de colores con name (es/en) y hex (#RRGGBB)');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date ?? '') || !Number.isFinite(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0, 10) !== data.date) {
    fail('date debe ser una fecha real con formato AAAA-MM-DD');
  }
  const files = await fs.readdir(folder);
  const covers = files.filter((name) => /^portada\.(jpe?g|png|webp|avif)$/i.test(name));
  if (!data.cover && covers.length > 1) fail('deja una sola portada o indica cover en project.json');
  const cover = data.cover || covers[0];
  if (!cover) fail('falta portada.jpg, portada.png, portada.webp o portada.avif');
  projectFile(folder, cover);

  let images;
  if (Array.isArray(data.images)) images = data.images;
  else {
    images = await optionalJson(path.join(folder, 'galeria.json'));
    if (images === null) {
      const names = await fs.readdir(path.join(folder, 'imagenes')).catch((error) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      });
      images = names.filter((name) => IMAGE_FILE.test(name) && !name.startsWith('.'))
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
        .map((name) => ({ file: `imagenes/${name}` }));
    }
  }
  if (!Array.isArray(images) || !images.length) fail('añade imágenes a imagenes/ o una galería en galeria.json');
  for (const image of images) {
    if (!image || typeof image !== 'object') fail('cada imagen debe indicar file');
    // Every gallery image is served from sirtraver.com: remote URLs (src) are not accepted.
    if (!image.file) fail('cada imagen debe ser un archivo local: {"file": "imagenes/01.webp"}');
    projectFile(folder, image.file);
    if (image.layout !== undefined && !['full', 'pair'].includes(image.layout)) fail(`${image.file}: layout debe ser "full" o "pair"`);
    // Optional: consecutive images with the same row name share one line at the same height.
    if (image.row !== undefined && !/^[a-z0-9-]{1,30}$/.test(image.row)) fail(`${image.file}: row debe ser un nombre corto (a-z, 0-9, -)`);
    // Optional: an image shown only on the Spanish or English page (e.g. a board with text in that language).
    if (image.lang !== undefined && !['es', 'en'].includes(image.lang)) fail(`${image.file}: lang debe ser "es" o "en"`);
  }
  // Master template (content/projects/PLANTILLA-MAESTRA.md): every picture it lists must be in the gallery.
  if (data.template !== undefined) {
    const known = new Set(images.map((image) => image.file));
    const check = (ref) => {
      for (const file of typeof ref === 'string' ? [ref] : [ref?.es, ref?.en]) if (!known.has(file)) fail(`template: ${file} no está en galeria.json`);
    };
    const bilingualText = (value) => ['en', 'es'].every((lang) => typeof value?.[lang] === 'string' && value[lang]);
    for (const key of ['identity', 'applications', 'campaign', 'series']) {
      for (const row of data.template[key] ?? []) {
        if (!Array.isArray(row) || row.length < 1 || row.length > 3) fail(`template.${key}: cada fila lleva una, dos o tres imágenes`);
        row.forEach(check);
      }
    }
    if (!data.template.applications && !data.template.series) fail('template: faltan las aplicaciones (o series, en un proyecto fotográfico)');
    for (const logo of data.template.logo ?? []) if (logo.image) check(logo.image); else if (![logo.background, ...(logo.colors ?? [])].every((hex) => /^#[0-9a-f]{6}$/i.test(hex ?? ''))) fail('template.logo: background y colors deben ser colores #RRGGBB');
    for (const key of ['logoImage', 'typographyImage']) if (data.template[key]) check(data.template[key]);
    for (const section of data.caseStudy ?? []) if (!bilingualText(section.title) || !bilingualText(section.text)) fail('caseStudy debe estar en español e inglés');
    (data.systemFiles ?? []).forEach(check);
    if (!bilingualText(data.line)) fail('falta line (frase del proyecto) en español e inglés');
    for (const key of ['field', 'onField', 'ground', 'ink']) if (!/^#[0-9a-f]{6}$/i.test(data.theme?.[key] ?? '')) fail(`theme.${key} debe ser un color #RRGGBB`);
  }
  if (data.hover !== undefined && !images.some((image) => image.file === data.hover)) fail('hover debe ser una de las imágenes de la galería');
  // Optional crop of the cover on portfolio cards (CSS object-position, e.g. "50% 85%").
  if (data.coverPosition !== undefined && !/^\d{1,3}% \d{1,3}%$/.test(data.coverPosition)) fail('coverPosition debe tener el formato "50% 85%"');
  // Optional spot: an MP4 in public/video/ (served from sirtraver.com) with a gallery image as poster.
  // One spot (object) or several (list), e.g. a vertical and a horizontal cut.
  for (const video of [...(data.video === undefined ? [] : [data.video].flat())]) {
    if (!/^\/video\/[a-z0-9-]+\/[a-z0-9-]+\.mp4$/.test(video?.src ?? '')) fail('video.src debe ser una ruta como /video/proyecto/spot.mp4');
    if (!images.some((image) => image.file === video.poster)) fail('video.poster debe ser una de las imágenes de la galería');
    if (!['en', 'es'].every(lang => typeof video.caption?.[lang] === 'string')) fail('video.caption debe contener texto en español e inglés');
    if (!/^\d+:\d+$/.test(video.aspect ?? '')) fail('video.aspect debe tener el formato 9:16');
    if (video.row !== undefined && !/^[a-z0-9-]{1,30}$/.test(video.row)) fail('video.row debe ser un nombre corto (a-z, 0-9, -) que comparta fila con imágenes de la galería');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(video.date ?? '')) fail('video.date debe ser la fecha de publicación del spot (AAAA-MM-DD)');
  }
  // Optional project film in the hero: horizontal 16:9 MP4 (plus a light one and a vertical one for phones) in public/video/.
  if (data.film !== undefined) {
    const film = data.film ?? {};
    for (const field of ['src', 'small', 'vertical'].filter((key) => key === 'src' || film[key] !== undefined)) if (!/^\/video\/[a-z0-9-]+\/[a-z0-9-]+\.mp4$/.test(film[field] ?? '')) fail(`film.${field} debe ser una ruta como /video/proyecto/proyecto.mp4`);
    if (!/^\/video\/[a-z0-9-]+\/[a-z0-9-]+\.jpg$/.test(film.poster ?? '')) fail('film.poster debe ser una ruta como /video/proyecto/proyecto-poster.jpg');
    if (!['caption', 'alt'].every(field => ['en', 'es'].every(lang => typeof film[field]?.[lang] === 'string' && film[field][lang]))) fail('film debe contener caption y alt en español e inglés');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(film.date ?? '')) fail('film.date debe tener el formato AAAA-MM-DD');
  }
  // Optional interactive piece: its own page in public/<name>/index.html, shown inside the case study.
  if (data.piece !== undefined) {
    if (!/^\/[a-z0-9-]+\/$/.test(data.piece?.src ?? '')) fail('piece.src debe ser una carpeta de public/, como /nueve-puntos/');
    if (!['title', 'caption'].every(field => ['en', 'es'].every(lang => typeof data.piece[field]?.[lang] === 'string'))) fail('piece debe contener title y caption en español e inglés');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.piece.date ?? '')) fail('piece.date debe tener el formato AAAA-MM-DD');
  }
  return { ...data, cover, images };
}
