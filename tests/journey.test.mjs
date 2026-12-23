import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { get, offline, resetCaches, withFetch } from './helpers.mjs';

beforeEach(resetCaches);

test('the header contact button leads to a translated contact form with five native FAQs and a real response commitment', async () => {
  for (const [home, contact, phrase] of [['/', '/contact/', '2 business days'], ['/es/', '/es/contacto/', '2 días laborables']]) {
    const html = await (await get(home)).text();
    // v51: the page CTAs were removed at the owner's request; the header button and the phone shortcut remain.
    const header = html.match(/<header class="site-header">([\s\S]*?)<\/header>/)[1];
    assert.ok(header.includes(`class="enquiry-button menu-enquiry" href="${contact}"`));
    assert.ok(!html.includes('class="hero-enquiry"'));
    assert.match(html, /class="page-intro"/);
    assert.ok(!html.includes('about-contact'), 'the home is only portfolio');
    const about = await (await get(home === '/' ? '/about/' : '/es/about/')).text();
    assert.ok(about.includes('class="about-contact"') && about.includes('class="about-post"'), 'contact and blog live in About');
    assert.ok(html.includes(`class="mobile-enquiry" href="${contact}"`));
    const page = await (await get(contact)).text();
    assert.ok(page.includes(phrase));
    assert.equal((page.match(/<details>/g) || []).length, 5);
    assert.equal((page.match(/<summary>/g) || []).length, 5);
    assert.ok(page.includes(contact.startsWith('/es') ? 'Los de 2026 son conceptuales' : 'The 2026 ones are concept projects'), 'the FAQ says plainly that the work is conceptual');
    assert.ok(page.includes('class="breadcrumbs"'));
    assert.ok(!page.includes('class="mobile-enquiry"'), 'no fixed CTA over the form');
  }
});

test('thank-you pages are translated, private-data free and excluded from indexing and sitemap', async () => {
  for (const [path, other] of [['/thank-you/', '/es/gracias/'], ['/es/gracias/', '/thank-you/']]) {
    const response = await get(path);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
    const html = await response.text();
    assert.ok(html.includes('<meta name="robots" content="noindex">'));
    assert.ok(!html.includes('rel="canonical"'));
    assert.ok(html.includes(`href="${other}" lang=`));
    assert.ok(!html.includes('<form'));
  }
  const sitemap = await (await get('/sitemap.xml')).text();
  assert.ok(!sitemap.includes('/gracias/') && !sitemap.includes('/thank-you/'));
  const resources = await (await get('/es/gracias/?notice=resources')).text();
  assert.ok(resources.includes('Ya estás en la lista.'));
  assert.ok(resources.includes('href="/thank-you/?notice=resources" lang="en"'));
  assert.ok(!resources.includes('2 días laborables'), 'launch sign-up does not promise a project reply');
});

test('when email notifications are absent, contact uses direct email rather than a silent inbox', async () => {
  const html = await (await get('/es/contacto/')).text();
  assert.ok(html.includes('contact-email-primary"'));
  assert.ok(html.includes('mailto:javier.traver.v@me.com'));
  assert.ok(!html.includes('<form'));
  const enabled = await (await get('/es/contacto/', { BREVO_API_KEY: 'test', CONTACT_TO: 'local@example.com' })).text();
  assert.ok(enabled.includes('<form class="contact-form"'));
  assert.ok(enabled.includes('data-redirect="/es/gracias/"'));
});

test('project breadcrumbs and study content remain readable on directly shared project URLs', async () => {
  for (const prefix of ['', '/es']) {
    const html = await (await get(`${prefix}/projects/colorsplash/`)).text();
    assert.ok(html.includes('<nav class="breadcrumbs"'));
    assert.ok(html.includes('aria-current="page">COLORSPLASH'));
    assert.ok(html.includes('part--sheet'), 'the idea is explained in text');
    assert.ok(!html.includes('class="project-enquiry"'), 'the header carries the contact button');
    assert.ok(html.includes('board-palette'), 'brand colours are rendered as HTML swatches');
    assert.ok(html.includes('data-reel') && !html.includes('reel--cover'), 'the project film opens the case study');
    const withoutFilm = await (await get(`${prefix}/projects/gigantes/`)).text();
    assert.ok(withoutFilm.includes('reel--cover'), 'until there is a film, the cover opens the case study');
  }
});

test('privacy describes remote gallery requests and all rendered main-page images have alt attributes', async () => {
  for (const path of ['/privacy/', '/es/privacidad/']) {
    const html = await (await get(path)).text();
    assert.ok(html.includes('GitHub Pages') && !html.includes('CDN'), 'every gallery image is served locally');
  }
  await withFetch(offline, async () => {
    for (const path of ['/', '/es/', '/about/', '/es/about/', '/resources/', '/es/resources/', '/es/projects/colorsplash/']) {
      const html = await (await get(path)).text();
      // Hover previews are decorative (aria-hidden): an empty alt is the correct alternative there.
      const content = html.replace(/<div class="card-hover" aria-hidden="true">[\s\S]*?<\/div>/g, '');
      for (const img of content.match(/<img\b[^>]*>/g) || []) assert.match(img, /\balt="[^"]+"/, path);
      for (const over of html.match(/<div class="card-hover" aria-hidden="true">[\s\S]*?<\/div>/g) || []) assert.match(over, /\balt=""|<video class="card-film" muted /, path);
      assert.ok(!html.includes('"@type":"LocalBusiness"') && !html.includes('"@type":"AggregateRating"'));
    }
  });
});

const formSource = await readFile(new URL('../public/assets/forms.js', import.meta.url), 'utf8');
async function submit({ ok = true, body = { status: 'sent' }, redirect = '/es/gracias/' } = {}) {
  let handler, navigated;
  const live = { textContent: '' }, button = { disabled: false };
  const form = { action: '/api/contact', dataset: { redirect, sending: 'sending', success: 'success', error: 'error' },
    elements: [{ name: 'email', type: 'email', value: 'local-test@example.com' }],
    querySelector: selector => selector.includes('status') ? live : button,
    addEventListener: (_, fn) => { handler = fn; }, reset() {} };
  vm.runInNewContext(formSource, { document: { querySelectorAll: () => [form] },
    fetch: async () => ({ ok, json: async () => body }), location: { assign: url => { navigated = url; } } });
  await handler({ preventDefault() {} });
  return { navigated, status: live.textContent, disabled: button.disabled };
}
test('enhanced contact forms redirect only on HTTP success; failed submissions stay in place', async () => {
  assert.equal((await submit()).navigated, '/es/gracias/');
  assert.deepEqual(await submit({ ok: false }), { navigated: undefined, status: 'error', disabled: false });
  assert.equal((await submit({ body: { status: 'invalid' } })).navigated, undefined);
  assert.equal((await submit({ redirect: '//another-site.example/' })).navigated, undefined);
});

test('static contact page offers the brief builder, with a plain mailto fallback', async () => {
  for (const [path, title] of [['/es/contacto/', 'Prepara tu brief'], ['/contact/', 'Build your brief']]) {
    const html = await (await get(path)).text();
    assert.ok(html.includes('data-brief='), path);
    assert.ok(html.includes(title), path);
    assert.ok(html.includes('class="enquiry-button brief-send" href="mailto:javier.traver.v@me.com"'), path);
    assert.match(html, /<script defer src="\/assets\/brief\.js[^"]*"/);
  }
  const enabled = await (await get('/es/contacto/', { BREVO_API_KEY: 'test', CONTACT_TO: 'local@example.com' })).text();
  assert.ok(!enabled.includes('data-brief='), 'the real form replaces the builder when a backend exists');
});
