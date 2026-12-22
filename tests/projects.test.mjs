import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';
import { activeProjects, allProjects, archivedProjects, findProject, homeProjects } from '../src/projects.js';
import { ORIGIN, get, offline, withFetch } from './helpers.mjs';
import { contentHash } from '../src/generated/content.js';

// Versioned gallery data (src/worker.js), kept for the dark viewer even though no page loads it now.
const GALLERIES_URL = `/assets/galleries.json?v=${contentHash}-v3`;

test('project folders produce a sorted portfolio without a central registry', () => {
  assert.ok(allProjects.length > 0);
  for (let i = 1; i < allProjects.length; i++) assert.ok(allProjects[i - 1].date >= allProjects[i].date);
  assert.equal(findProject('83737217').slug, 'gigantes', 'old Behance IDs still resolve');
});

test('covers have optimized local variants and galleries retain remote originals with dimensions', async () => {
  for (const p of allProjects) {
    for (const image of [p.cover]) {
      assert.match(image.color, /^#[0-9a-f]{6}$/);
      for (const format of ['avif', 'webp']) {
        assert.ok(image[format].length >= 1);
        for (const [url, width] of image[format]) {
          assert.ok(width <= image.width, `${url} is not upscaled`);
          assert.ok((await stat(new URL(`../public${url}`, import.meta.url))).size > 0, url);
        }
      }
    }
    assert.match(p.cover.og, /\.jpg$/, 'covers have a JPEG for social previews');
  }
});

test('each gallery follows its own project folder definition', async () => {
  const { readProjectDefinition } = await import('../scripts/project-files.mjs');
  for (const p of allProjects) {
    const source = await readProjectDefinition(p.slug);
    assert.equal(p.images.length, source.images.length);
    for (const image of p.images) {
      assert.ok(!image.src, 'gallery images are local');
      assert.ok(image.avif.length && image.webp.length);
      assert.ok(image.width > 0 && image.height > 0);
    }
    source.images.forEach((image) => assert.ok(image.file, 'galeria.json lists local files'));
  }
});

test('home: the selected projects share one grid with lazy images and link to the archive', async () => {
  await withFetch(offline, async () => {
    for (const [path, prefix] of [['/', ''], ['/es/', '/es']]) {
      const html = await (await get(path)).text();
      assert.ok(!html.includes('class="featured-project"'));
      const cards = [...html.matchAll(/<a class="project-card" href="([^"]+)" data-project="([^"]+)"(?: style="--accent:#[0-9A-F]{6}")?>/g)].map((m) => m[2]);
      assert.deepEqual(cards, homeProjects.map(p => p.slug), path);
      assert.equal(cards.length % 2, 0, 'two-column grid: an even number of cards, none left alone');
      assert.ok(html.includes('class="more-button"'), 'a "more projects" button closes the grid');
      assert.ok(!html.includes('<span aria-hidden="true">↗</span></a>'), 'cards drop the corner arrow');
      assert.ok(html.includes('style="view-transition-name:cover-kudake"'), 'card cover morphs into the case hero');
      assert.equal((html.match(/fetchpriority="high"/g) || []).length, 1, 'only the first card cover is high priority');
      assert.ok(html.includes('<source type="image/avif"'));
      assert.match(html, /style="background-color:#[0-9a-f]{6};--ar:\d+\/\d+"/, 'placeholder colour and reserved ratio');
    }
    const english = await (await get('/')).text();
    assert.ok(english.includes('<h3>SOLFA</h3><span class="card-year">2026</span>'));
    assert.ok(english.includes('<h3>OYE</h3><span class="card-year">2026</span>'));
    const spanish = await (await get('/es/')).text();
    assert.ok(!spanish.includes('<h3>Tipografía en movimiento</h3>'), 'archived work stays off the home grid');
    assert.deepEqual(activeProjects.map(p => p.slug), ['remilgo', 'brasa', 'oye', 'solfa', 'kudake', 'colorsplash', 'olmedo-clasico', 'autoescuela-oasis', 'flamenco-urbano', 'sirtraver']);
    assert.equal(activeProjects.length + archivedProjects.length, allProjects.length);
    assert.ok(spanish.includes('<p class="archive-link"><a class="more-button" href="/es/archive/">Ver más proyectos'));
    const hovers = activeProjects.filter(p => p.hover).length;
    assert.equal(hovers, activeProjects.length, 'every selected project has a hover image');
    assert.equal((spanish.match(/loading="lazy"/g) || []).length, homeProjects.length - 1 + homeProjects.filter(p => p.hover).length);
    assert.ok(!spanish.includes('Último proyecto'));
  });
});

test('case study pages: facts, captioned gallery and structured data', async () => {
  for (const p of allProjects) {
    for (const prefix of ['', '/es']) {
      const path = `${prefix}/projects/${p.slug}/`;
      const response = await get(path);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}${path}">`));
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      // Images tagged with a language (boards with text) only appear on that language's page.
      const shown = p.images.filter((image) => !image.lang || image.lang === (prefix ? 'es' : 'en'));
      assert.equal((html.match(/<figure[\s>]/g) || []).length, shown.length + p.videos.length + (p.piece ? 1 : 0), path);
      for (const video of p.videos) assert.ok(html.includes('<video controls playsinline preload="none"') && html.includes(`<source src="${video.src}`), 'each spot loads only on play');
      assert.equal((html.match(/class="project-image"/g) || []).length, shown.length, path);
      assert.ok(!html.includes('class="is-full"') && !html.includes('class="gallery-pair"'), 'every image stays inside the page column');
      // Images grouped by "row" share one line; the number of rows matches the data.
      // A spot with "row" joins the images of that row; the other spots share one row when there are several.
      const videoRows = new Set(p.videos.map((video) => video.row).filter((row) => row && shown.some((image) => image.row === row)));
      const rows = new Set(shown.map((image, i) => image.row && (shown[i - 1]?.row === image.row || shown[i + 1]?.row === image.row || videoRows.has(image.row)) ? image.row : null).filter(Boolean));
      const freeVideos = p.videos.filter((video) => !videoRows.has(video.row)).length;
      assert.equal((html.match(/class="gallery-row"/g) || []).length, rows.size + (freeVideos > 1 ? 1 : 0), path);
      assert.ok(!html.includes('data-zoom-src') && !html.includes('gallery-zoom') && !html.includes('image-zoom.js'), 'images do not open a viewer or a separate file');
      assert.ok(html.includes('class="project-design"'), 'the formal design is explained independently of the concept');
      for (const section of p.designDetails) {
        const lang = prefix ? 'es' : 'en';
        assert.ok(html.includes(section.title[lang]) && html.includes(section.text[lang]));
      }
      assert.ok(html.includes('class="project-facts"'));
      if (p.tools.length) assert.ok(html.includes(p.tools.join(' · ')), path);
      else assert.ok(!html.includes('<dt>Tools</dt>') && !html.includes('<dt>Herramientas</dt>'), path);
      assert.ok(!html.includes('class="project-original"'), 'the shared project page also avoids the redundant Behance action');
      assert.ok(html.includes(`<meta property="og:image" content="${ORIGIN}/media/${p.slug}/cover-og.`));
      const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      const image = data['@graph'].find((node) => node['@type'] === 'ImageObject');
      assert.equal(image.creditText, 'Javier Traver');
      assert.ok(image.contentUrl.startsWith(`${ORIGIN}/media/`), image.contentUrl);
    }
  }
});

test('a project film takes the hero over the cover, muted, with its own styles and script', async () => {
  for (const project of allProjects) {
    for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
      const html = await (await get(`${prefix}/projects/${project.slug}/`)).text();
      if (!project.film) { assert.ok(!html.includes('film.js') && !html.includes('has-film'), project.slug); continue; }
      const hero = html.match(/<div class="project-hero has-film"[\s\S]*?<\/video><\/div>/)[0];
      assert.match(hero, /<picture>|<img/, 'the cover stays in the page');
      assert.match(hero, /<video controls muted loop playsinline preload="none"/);
      assert.ok(!/ autoplay/.test(hero), 'film.js starts it, so reduced motion is respected');
      assert.ok(hero.includes(project.film.src) && hero.includes(`aria-label="${project.film.alt[lang]}"`));
      assert.ok(html.includes('data-film-toggle') && html.includes('data-film-sound') && html.includes('/assets/film.css') && html.includes('/assets/film.js'));
      const nodes = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
      assert.ok(nodes.some((node) => node['@id']?.endsWith('#film') && node['@type'] === 'VideoObject'));
      for (const file of [project.film.src, project.film.small, project.film.poster].filter(Boolean)) assert.equal((await get(file)).status, 200, file);
    }
  }
});

test('an interactive piece has its own page and is framed only by its case study', async () => {
  const project = findProject('sirtraver');
  for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
    const html = await (await get(`${prefix}/projects/sirtraver/`)).text();
    assert.ok(html.includes(`<iframe src="${project.piece.src}?lang=${lang}" title="${project.piece.title[lang]}" loading="lazy"`), lang);
    const nodes = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    assert.ok(nodes.some((node) => node['@id']?.endsWith('#piece') && node.name === project.piece.title[lang]));
  }
  const page = await get(project.piece.src);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('Content-Type'), /text\/html/);
  assert.match(page.headers.get('Content-Security-Policy'), /frame-ancestors 'self'/);
  const body = await page.text();
  assert.ok(!/<script(?![^>]*\ssrc=)|<style/.test(body), 'no inline code: the site CSP blocks it');
  for (const [, file] of body.matchAll(/(?:src|href)="(nueve-puntos\.(?:js|css))\?v=/g)) assert.equal((await get(project.piece.src + file)).status, 200, file);
  for (const other of allProjects.filter((p) => !p.piece)) assert.ok(!(await (await get(`/projects/${other.slug}/`)).text()).includes('<iframe'), other.slug);
});

test('old project URLs redirect to the canonical case study', async () => {
  for (const [from, to] of [
    ['/projects/216560651/', '/projects/sirtraver/'],
    ['/es/projects/207304547/', '/es/projects/greens/'],
    ['/projects/kudake', '/projects/kudake/'],
  ]) {
    const response = await get(from);
    assert.equal(response.status, 301, from);
    assert.equal(response.headers.get('Location'), `${ORIGIN}${to}`);
  }
  assert.equal((await get('/projects/unknown/')).status, 404);
});

test('viewer gallery data is versioned and accepts remote or local project images', async () => {
  const html = await withFetch(offline, async () => (await get('/')).text());
  assert.ok(!html.includes('data-gallery='), 'home cards link to the case studies; the viewer is not loaded');
  const url = GALLERIES_URL;
  const response = await get(url);
  assert.equal(response.headers.get('Cache-Control'), 'public, max-age=31536000, immutable');
  const galleries = await response.json();
  assert.deepEqual(Object.keys(galleries).sort(), activeProjects.map(p => p.slug).sort());
  assert.ok(url.endsWith('-v3'), 'project tools have a fresh cache version');
  for (const [slug, gallery] of Object.entries(galleries)) {
    assert.equal(gallery.category, findProject(slug).category);
    assert.equal(gallery.year, findProject(slug).year);
    assert.deepEqual(gallery.deliverables, findProject(slug).deliverables);
    assert.deepEqual(gallery.tools, findProject(slug).tools);
    assert.ok(!('behance' in gallery), 'the viewer no longer includes external project links');
    for (const image of gallery.images) {
      assert.ok(!image.src, 'gallery images are local');
      for (const [url] of [...image.avif, ...image.webp]) assert.ok(url.startsWith("/media/"));
      assert.ok(image.width > 0 && image.height > 0);
    }
  }
});

test('the three PDF projects are labelled as concepts on cards, pages and viewer data', async () => {
  const slugs = ['colorsplash', 'olmedo-clasico', 'autoescuela-oasis'];
  for (const [lang, prefix, label] of [['en', '', 'Concept project'], ['es', '/es', 'Proyecto conceptual']]) {
    const home = await withFetch(offline, async () => (await get(`${prefix}/`)).text());
    const galleries = await (await get(GALLERIES_URL)).json();
    for (const slug of slugs) {
      const project = findProject(slug);
      assert.equal(project.conceptual, true, slug);
      assert.equal(project.client, '', 'independent concepts have no commissioned client');
      assert.equal(project.behance, '', 'local projects must not point to an invented Behance page');
      assert.ok(project.images.length >= 6, 'all six source pages are retained');
      assert.ok(project.palette.length >= 2, 'the brand colours are documented as swatches');
      assert.equal(galleries[slug].conceptual, true);
      const card = home.match(new RegExp(`<a class="project-card[^"]*"[^>]*data-project="${slug}"[\\s\\S]*?</a>`))[0];
      assert.ok(card.includes(label), `${lang}: ${slug} card`);
      const page = await (await get(`${prefix}/projects/${slug}/`)).text();
      assert.ok(page.includes(label), `${lang}: ${slug} page`);
      const work = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'].find(node => node['@type'] === 'CreativeWork');
      assert.equal(work.creativeWorkStatus, label);
    }
  }
});

test('earlier projects live in the archive with their own pages', async () => {
  assert.deepEqual(archivedProjects.map(p => p.slug).sort(), ['gigantes', 'greens', 'more', 'type-in-motion', 'wobble']);
  for (const p of archivedProjects) assert.ok(!p.tools.includes('ChatGPT') || p.year >= 2023, `${p.slug}: no anachronistic tools`);
  for (const [path, lang] of [['/archive/', 'en'], ['/es/archive/', 'es']]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    for (const p of archivedProjects) assert.ok(html.includes(`data-project="${p.slug}"`), `${path} ${p.slug}`);
  }
});


test('concept narratives reach both SSR pages and the in-page viewer without fabricated outcomes', async () => {
  const home = await withFetch(offline, async () => (await get('/')).text());
  const data = await (await get(GALLERIES_URL)).json();
  for (const slug of ['colorsplash', 'olmedo-clasico', 'autoescuela-oasis']) {
    const project = findProject(slug);
    assert.ok(project.caseStudy.length >= 3);
    assert.equal(project.client, '');
    // The result states what the concept demonstrates; it never claims a client, figures or an outcome.
    assert.ok(project.result.es.startsWith('Proyecto conceptual.') && project.result.en.startsWith('Concept project.'), slug);
    for (const text of Object.values(project.result)) assert.ok(!/\d|client|cliente|ventas|sales|%/.test(text), `${slug}: no invented outcomes`);
    assert.deepEqual(data[slug].caseStudy, project.caseStudy);
    for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
      const html = await (await get(`${prefix}/projects/${slug}/`)).text();
      assert.ok(html.includes('class="project-story"'));
      for (const section of project.caseStudy) assert.ok(html.includes(section.title[lang]));
      assert.ok(!html.includes('data-zoom-src=') && !html.includes('/assets/image-zoom.js'));
    }
  }
});
