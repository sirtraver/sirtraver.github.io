// Projects come from content/projects/ (see content/README.md), processed at build time.
import { projects } from './generated/content.js';

const order = (p) => p.portfolioOrder ?? Number.MAX_SAFE_INTEGER;
/** All projects, newest first. Those of the same day follow portfolioOrder. */
export const allProjects = [...projects].sort((a, b) => b.date.localeCompare(a.date) || order(a) - order(b));
/** Recent work: the projects that lead the portfolio, in its own order (services, gallery data). */
export const activeProjects = allProjects.filter((p) => !p.archived).sort((a, b) => order(a) - order(b) || b.date.localeCompare(a.date));
/** Earlier work (archived: true). It closes the grid of the home page. */
export const archivedProjects = allProjects.filter((p) => p.archived);
/** The opening gallery of the home page, in order. The grid under it shows every project. */
export const FEATURED = ['brasa', 'oye', 'solfa', 'kudake', 'colorsplash', 'flamenco-urbano'];

/** Finds a project by slug, or by Behance ID for URLs of the previous site. */
export const findProject = (key) => projects.find((p) => p.slug === key) ?? projects.find((p) => p.id !== null && String(p.id) === key);
