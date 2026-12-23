import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';
import { FEATURED, activeProjects, allProjects, archivedProjects, findProject } from '../src/projects.js';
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
    assert.equal(p.images.length, source.images.filter((image) => !image.hidden).length);
    for (const image of p.images) {
      assert.ok(!image.src, 'gallery images are local');
      assert.ok(image.avif.length && image.webp.length);
      assert.ok(image.width > 0 && image.height > 0);
    }
    source.images.forEach((image) => assert.ok(image.file, 'galeria.json lists local files'));
  }
});

test('home: a gallery with a selection, then every project in one grid, newest first', async () => {
  await withFetch(offline, async () => {
    for (const [path, prefix] of [['/', ''], ['/es/', '/es']]) {
      const html = await (await get(path)).text();
      const links = (part) => [...part.matchAll(/<a[^>]* href="([^"]*\/projects\/([^/"]+)\/)"/g)].map(([, href, slug]) => { assert.equal(href, `${prefix}/projects/${slug}/`); return slug; });
      const gallery = links(html.match(/<section class="gallery"[\s\S]*?<\/section>/)[0]);
      const grid = links(html.match(/<section class="project-grid"[\s\S]*?<\/section>/)[0]);
      assert.deepEqual(gallery, FEATURED);
      assert.deepEqual(grid, allProjects.map((p) => p.slug), 'the grid shows everything');
      const dates = grid.map((slug) => findProject(slug).date);
      assert.deepEqual(dates, [...dates].sort().reverse(), 'newest first');
      assert.ok(!html.includes('class="index"') && !html.includes('/blog/'), 'no second list, and nothing but portfolio');
      assert.ok(html.includes('class="gallery-pause"'), 'the moving gallery can be paused');
      assert.equal((html.match(/fetchpriority="high"/g) || []).length, 1, 'only the first picture is high priority');
      assert.equal((html.match(/<video/g) || []).length, (html.match(/preload="none"/g) || []).length, 'videos load only when they play');
      assert.match(html, /style="background-color:#[0-9a-f]{6};--ar:\d+\/\d+"/, 'placeholder colour and reserved ratio');
    }
    assert.deepEqual(activeProjects.map((p) => p.slug), ['brasa', 'oye', 'solfa', 'kudake', 'colorsplash', 'olmedo-clasico', 'autoescuela-oasis', 'flamenco-urbano', 'sirtraver']);
  });
});

test('case study pages: the same parts in the same order, from project.json', async () => {
  for (const p of allProjects) {
    assert.ok((p.template.series ?? p.template.applications).length && p.caseStudy.length === 3 && p.line.es && p.line.en, `${p.slug}: every published project has its own edit`);
    for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
      const path = `${prefix}/projects/${p.slug}/`;
      const response = await get(path);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}${path}">`));
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      assert.ok(/class="reel[ "]/.test(html) && /class="opening[ "]/.test(html) && html.includes('part--sheet'), path);
      // Every image of the gallery shown in this language is on the page, so the sitemap matches what visitors see.
      for (const image of p.images.filter((item) => !item.lang || item.lang === lang)) assert.ok(html.includes(image.webp[0][0]) || html.includes(image.webp.at(-1)[0]), `${path} ${image.file}`);
      if (p.film) assert.ok(html.includes('data-reel') && html.includes('data-reel-play'), 'the showreel can be paused');
      for (const video of p.videos) assert.ok(html.includes('<video controls playsinline preload="none"') && html.includes(`<source src="${video.src}`), 'each spot loads only on play');
      assert.deepEqual([...html.matchAll(/class="part part--(\w+)/g)].map((match) => match[1]), p.template.series ? ['series', 'sheet'] : ['identity', 'applications', ...(p.template.campaign?.length || p.videos.length ? ['campaign'] : []), 'sheet'], `${path}: the parts of the master template, in order`);
      assert.ok(!html.includes('scene-routes') && !html.includes('is-discarded'), 'discarded ideas are not shown');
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

test('a project film opens its case, muted, and plays in the home gallery', async () => {
  for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
    const home = await (await get(`${prefix}/`)).text();
    for (const project of allProjects) {
      const html = await (await get(`${prefix}/projects/${project.slug}/`)).text();
      if (!project.film) { assert.ok(!html.includes('data-reel'), project.slug); continue; }
      const { film } = project;
      const reel = html.match(/<div class="reel">[\s\S]*?<\/video>/)[0];
      assert.match(reel, /<video muted loop playsinline/);
      assert.ok(!/ autoplay/.test(reel), 'case.js starts it, so reduced motion is respected');
      assert.ok(reel.includes(film.src) && reel.includes(`aria-label="${film.alt[lang]}"`));
      assert.ok(html.includes('data-reel-play') && html.includes('data-reel-sound'));
      const nodes = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
      assert.ok(nodes.some((node) => node['@id']?.endsWith('#film') && node['@type'] === 'VideoObject'));
      for (const file of [film.src, film.small, film.cut, film.cutSmall, film.poster].filter(Boolean)) assert.equal((await get(file)).status, 200, file);
      const slide = home.match(/class="gallery-track"[\s\S]*?<\/ul>/)[0].split('data-slide').find((part) => part.includes(`/projects/${project.slug}/"`));
      if (slide) assert.ok(slide.includes(`data-src="${film.cut || film.src}"`), 'the slide plays the short edit, or the whole film');
      const card = home.match(new RegExp(`<a class="project-card"[^>]*data-project="${project.slug}"[\\s\\S]*?</a>`))[0];
      assert.ok(card.includes(`data-src="${film.small || film.src}"`), 'the card plays the film of its case on hover');
    }
  }
});

test('an interactive piece has its own page and is framed only by its case study', async () => {
  const project = findProject('sirtraver');
  for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
    const html = await (await get(`${prefix}/projects/sirtraver/`)).text();
    assert.ok(html.includes(`<iframe src="${project.piece.src}?lang=${lang}" title="${project.piece.title[lang]}"`), lang);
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

test('earlier projects keep their own pages; the old archive and the retired one lead home', async () => {
  assert.deepEqual(archivedProjects.map((p) => p.slug).sort(), ['gigantes', 'greens', 'more', 'wobble']);
  for (const p of archivedProjects) assert.ok(!p.tools.includes('ChatGPT') || p.year >= 2023, `${p.slug}: no anachronistic tools`);
  for (const prefix of ['', '/es']) for (const old of ['/archive/', '/projects/type-in-motion/']) {
    const response = await get(prefix + old);
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('Location'), `${ORIGIN}${prefix}/`);
  }
});

test('search: every project says what it is in its title and what its cover shows', async () => {
  const titles = new Set();
  for (const p of allProjects) for (const [lang, prefix] of [['en', ''], ['es', '/es']]) {
    assert.ok(p.seo[lang] && p.coverAlt[lang].length > 30, p.slug);
    const html = await (await get(`${prefix}/projects/${p.slug}/`)).text();
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(title.includes(p.seo[lang]) && title.length <= 80, title);
    assert.ok(html.includes(`alt="${p.coverAlt[lang]}"`) || p.piece || p.template.series, `${p.slug}: cover described`);
    titles.add(title);
    for (const [, date] of html.matchAll(/"uploadDate":"([^"]+)"/g)) assert.match(date, /T00:00:00\+01:00$/);
    if (p.film) for (const url of [p.film.src, p.film.poster]) assert.ok(html.includes(`"${url}"`) && html.includes(`${ORIGIN}${url}"`), 'one address per file');
  }
  assert.equal(titles.size, allProjects.length * 2);
});

test('Gigantes is a photo series: every picture, in colour', () => {
  const project = findProject('gigantes');
  assert.equal(project.images.length, 24);
  assert.equal(project.template.series.flat().length, 24);
});

test('projects open over the portfolio from the home, and stay plain links', async () => {
  await withFetch(offline, async () => {
    for (const path of ['/', '/es/']) {
      const html = await (await get(path)).text();
      assert.ok(html.includes('/assets/sheet.js') && html.includes('/assets/sheet.css'), path);
      assert.match(html, /<a class="project-card" href="\/(?:es\/)?projects\//, 'without JavaScript the card is a link');
    }
  });
  const code = await readFile(new URL('../public/assets/sheet.js', import.meta.url), 'utf8');
  for (const piece of ['showModal', 'pushState', 'popstate', 'metaKey', 'prefers-reduced-motion', 'location.assign']) assert.ok(code.includes(piece), piece);
});
