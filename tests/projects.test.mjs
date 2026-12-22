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

test('home: sampler, project grid with lazy images, discipline index and archive link', async () => {
  await withFetch(offline, async () => {
    for (const [path, prefix, label] of [['/', '', 'See earlier projects'], ['/es/', '/es', 'Ver proyectos anteriores']]) {
      const html = await (await get(path)).text();
      const slugs = homeProjects.map((p) => p.slug);
      const cards = [...html.matchAll(/<a class="project-card [^"]*" href="([^"]+)" data-project="([^"]+)"/g)];
      assert.deepEqual(cards.map((m) => m[2]), slugs, path);
      for (const [, href, slug] of cards) assert.equal(href, `${prefix}/projects/${slug}/`);
      const sampler = html.match(/<nav class="sampler"[\s\S]*?<\/nav>/)[0];
      assert.deepEqual([...sampler.matchAll(/<a href="[^"]*\/projects\/([^/]+)\/"/g)].map((m) => m[1]), slugs, 'the sampler shows the same brands in the same order');
      assert.ok(html.includes(`href="${prefix}/archive/">${label}`));
      for (const [, slug] of html.match(/<section class="abilities">[\s\S]*?<\/section>/)[0].matchAll(/projects\/([^/]+)\//g)) assert.ok(findProject(slug), slug);
      assert.match(html, /style="background-color:#[0-9a-f]{6};--ar:\d+\/\d+"/, 'placeholder colour and reserved ratio');
      assert.equal((html.match(/<video/g) || []).length, (html.match(/preload="none"/g) || []).length, 'loops load only on screen');
      assert.ok(html.includes('data-motion'), 'moving images can be paused');
    }
    assert.deepEqual(activeProjects.map((p) => p.slug), ['remilgo', 'oye', 'brasa', 'solfa', 'kudake', 'flamenco-urbano', 'olmedo-clasico', 'colorsplash', 'autoescuela-oasis', 'sirtraver']);
    assert.equal(activeProjects.length + archivedProjects.length, allProjects.length);
  });
});

test('case study pages: opening, scenes from project.json, credits and structured data', async () => {
  for (const p of allProjects) {
    assert.ok(p.scenes.length && p.line.es && p.line.en, `${p.slug}: every published project has its own edit`);
    for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
      const path = `${prefix}/projects/${p.slug}/`;
      const response = await get(path);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}${path}">`));
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      assert.ok(html.includes('class="opening"') && html.includes('class="credits"'), path);
      // Every image of the gallery shown in this language is on the page, so the sitemap matches what visitors see.
      for (const image of p.images.filter((item) => !item.lang || item.lang === lang)) assert.ok(html.includes(image.webp[0][0]) || html.includes(image.webp.at(-1)[0]), `${path} ${image.file}`);
      for (const video of p.videos) assert.ok(html.includes('<video controls playsinline preload="none"') && html.includes(`<source src="${video.src}`), 'each spot loads only on play');
      if (p.tools.length) assert.ok(html.includes(p.tools.join(', ')), path);
      if (p.conceptual) assert.ok(html.includes(lang === 'es' ? 'simulaciones' : 'simulations'), `${path}: says the scenes are simulated`);
      assert.ok(html.includes(`<meta property="og:image" content="${ORIGIN}/media/${p.slug}/cover-og.`));
      const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      const image = data['@graph'].find((node) => node['@type'] === 'ImageObject');
      assert.equal(image.creditText, 'Javier Traver');
      assert.ok(image.contentUrl.startsWith(`${ORIGIN}/media/`), image.contentUrl);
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

test('invented brands are labelled as concepts on cards, pages, structured data and viewer data', async () => {
  const concepts = activeProjects.filter((p) => p.slug !== 'sirtraver');
  for (const [lang, prefix, label] of [['en', '', 'Concept project'], ['es', '/es', 'Proyecto conceptual']]) {
    const home = await withFetch(offline, async () => (await get(`${prefix}/`)).text());
    const galleries = await (await get(GALLERIES_URL)).json();
    for (const project of concepts) {
      assert.equal(project.conceptual, true, project.slug);
      assert.equal(project.client, '', 'independent concepts have no commissioned client');
      assert.ok(project.palette.length >= 2, 'the brand colours are documented as swatches');
      assert.equal(galleries[project.slug].conceptual, true);
      const card = home.match(new RegExp(`<a class="project-card[^"]*"[^>]*data-project="${project.slug}"[\\s\\S]*?</a>`))[0];
      assert.ok(card.toLowerCase().includes(label.toLowerCase()), `${lang}: ${project.slug} card`);
      const page = await (await get(`${prefix}/projects/${project.slug}/`)).text();
      assert.ok(page.includes(label), `${lang}: ${project.slug} page`);
      const work = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'].find((node) => node['@type'] === 'CreativeWork');
      assert.equal(work.creativeWorkStatus, label);
      // The closing text states what the concept is; it never claims a client, figures or an outcome.
      assert.ok(project.result[lang].startsWith(label), project.slug);
      assert.ok(!/\d|cliente|ventas|sales|%/.test(project.result[lang]), `${project.slug}: no invented outcomes`);
    }
  }
});

test('earlier projects live in the archive with their own pages; the retired one redirects there', async () => {
  assert.deepEqual(archivedProjects.map((p) => p.slug).sort(), ['gigantes', 'greens', 'more', 'wobble']);
  for (const p of archivedProjects) assert.ok(!p.tools.includes('ChatGPT') || p.year >= 2023, `${p.slug}: no anachronistic tools`);
  for (const prefix of ['', '/es']) {
    const response = await get(`${prefix}/archive/`);
    assert.equal(response.status, 200);
    const html = await response.text();
    for (const p of archivedProjects) assert.ok(html.includes(`data-project="${p.slug}"`), p.slug);
    const retired = await get(`${prefix}/projects/type-in-motion/`);
    assert.equal(retired.status, 301);
    assert.equal(retired.headers.get('Location'), `${ORIGIN}${prefix}/archive/`);
  }
});
