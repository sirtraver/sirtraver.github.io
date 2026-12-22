// What each project still needs to complete the master template: `npm run projects` (all) or `npm run projects brasa`.
// The list is the one in content/projects/PLANTILLA-MAESTRA.md. Nothing here blocks publishing.
import { readFileSync } from 'node:fs';
import { hasLogo } from '../src/brand.js';
import { projectFolders, readProjectDefinition } from './project-files.mjs';

const live = readFileSync(new URL('../src/views/systems.js', import.meta.url), 'utf8').match(/const SYSTEMS = \{(.*?)\}/s)[1];
const pictures = (rows = []) => rows.flat().length;

export const PIECES = [
  ['vídeo horizontal', (p) => p.film || p.piece], // an interactive piece takes its place
  ['vídeo vertical', (p) => p.film?.vertical],
  ['logotipo recortado', (p, slug) => hasLogo(slug)],
  ['2 versiones de logotipo', (p) => p.template.logo?.length >= 3],
  ['3 colores o más', (p) => p.palette?.length >= 3],
  ['tipografía', (p) => p.template.typography?.length],
  ['muestra tipográfica', (p) => p.template.typographyImage],
  ['demostración en vivo', (p, slug) => new RegExp(`\\b${slug}\\b`).test(live)],
  ['5 aplicaciones', (p) => pictures(p.template.applications) >= 5],
  ['3 piezas de campaña', (p) => pictures(p.template.campaign) >= 3],
  ['papel', (p) => p.role?.es],
  ['herramientas', (p) => p.tools?.length],
];

export async function status(only = []) {
  const rows = [];
  for (const slug of await projectFolders()) {
    if (only.length && !only.includes(slug)) continue;
    const project = await readProjectDefinition(slug);
    if (!project?.template) continue; // drafts
    // A photo series only needs its pictures and its texts.
    const missing = project.template.series ? [] : PIECES.filter(([, done]) => !done(project, slug)).map(([name]) => name);
    rows.push({ slug, order: project.archived ? 100 : (project.portfolioOrder ?? 99), missing });
  }
  return rows.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  for (const { slug, missing } of await status(process.argv.slice(2))) console.log(`${slug.padEnd(20)} ${missing.length ? `falta: ${missing.join(', ')}` : 'completo'}`);
}
