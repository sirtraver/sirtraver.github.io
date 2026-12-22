import assert from 'node:assert/strict';
import { test } from 'node:test';
import { get } from './helpers.mjs';

test('About: profile, how AI is used, experience and links to CV, contact and services', async () => {
  for (const [path, cv, contact, ai] of [['/es/about/', '/cv/', '/es/contacto/', 'Cómo uso la IA'], ['/about/', '/resume/', '/contact/', 'How I use AI']]) {
    const html = await (await get(path)).text();
    assert.ok(html.includes('profile-social'));
    for (const href of [cv, contact]) assert.ok(html.includes(`href="${href}"`), href);
    for (const text of [ai, '2017', 'Universidad Complutense de Madrid', 'Visual Designer &amp; Marketing']) assert.ok(html.includes(text), text);
    assert.ok(!html.includes('tel:'), 'the private CV phone is not turned into a public contact link');
    assert.ok(!html.includes('.pdf'), 'the full private CV is not uploaded as a public download');
  }
});

test('the professional role is identical in both languages and in public metadata', async () => {
  const { CONTENT, ROLE } = await import('../src/content.js');
  for (const lang of ['es', 'en']) {
    assert.equal(CONTENT[lang].about.role, ROLE);
    assert.ok(CONTENT[lang].home.lead.includes(ROLE));
    assert.ok(CONTENT[lang].project.intro('Identity', 2026).includes(ROLE));
    assert.ok(CONTENT[lang].project.description('Project', 'Identity', 6, 2026).includes(ROLE));
    const html = await (await get(lang === 'es' ? '/es/about/' : '/about/')).text();
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(data['@graph'].find(node => node['@type'] === 'Person').jobTitle, ROLE);
    assert.ok(html.includes('Visual Designer &amp; Marketing'));
  }
});
