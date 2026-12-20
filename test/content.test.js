// Run with: npm test (uses Node's built-in test runner, no extra packages)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normalise, publicView, validate, decodeImage, safeUrl } from '../content.js';

test('the content file in the repo loads cleanly', () => {
  const content = normalise(JSON.parse(fs.readFileSync(new URL('../data/content.json', import.meta.url), 'utf8')));
  assert.ok(content.items.length >= 4);
  assert.ok(content.journey.length >= 1);
  assert.deepEqual(content.types.map((type) => type.id), ['app', 'video', 'creative']);
});

test('an old file with about and projects is upgraded without losing projects', () => {
  const old = { about: { headline: 'Hi' }, projects: [{ id: 'pingly', title: 'Pingly', status: 'Deployed', demo: 'https://example.com', tools: ['React'], published: true }] };
  const content = normalise(old);
  assert.equal(content.items.length, 1);
  assert.equal(content.items[0].title, 'Pingly');
  assert.equal(content.items[0].status, 'Live');
  assert.equal(content.items[0].link, 'https://example.com');
  assert.deepEqual(content.items[0].tags, ['React']);
});

test('visitors never see drafts or items of hidden types', () => {
  const content = normalise({
    site: { headline: 'x' },
    types: [{ id: 'app', name: 'Apps' }, { id: 'secret', name: 'Secret', hidden: true }, { id: 'empty', name: 'Empty' }],
    items: [
      { id: 'a', title: 'Shown', type: 'app', status: 'Live', published: true },
      { id: 'b', title: 'Draft', type: 'app', status: 'Live', published: false },
      { id: 'c', title: 'Hidden type', type: 'secret', status: 'Live', published: true }
    ],
    journey: []
  });
  const view = publicView(content);
  assert.deepEqual(view.items.map((item) => item.title), ['Shown']);
  assert.deepEqual(view.types.map((type) => type.id), ['app'], 'only types with something to show become filter chips');
});

test('unsafe links are dropped', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl('//evil.example'), '');
  assert.equal(safeUrl('/covers/a.jpg'), '');
  assert.equal(safeUrl('/covers/a.jpg', { allowRelative: true }), '/covers/a.jpg');
  const item = normalise({ items: [{ id: 'x', title: 'x', link: 'javascript:alert(1)', image_url: 'javascript:x' }] }).items[0];
  assert.equal(item.link, '');
  assert.equal(item.image_url, '');
});

test('an item with an unknown type falls back to the first type', () => {
  const content = normalise({ types: [{ id: 'app', name: 'Apps' }], items: [{ id: 'x', title: 'x', type: 'nope' }] });
  assert.equal(content.items[0].type, 'app');
});

test('a save must include a headline, items, types and journey', () => {
  assert.ok(validate({}));
  assert.ok(validate({ site: { headline: ' ' }, items: [], types: [{}], journey: [] }));
  assert.ok(validate({ site: { headline: 'Hi' }, items: [], types: [], journey: [] }));
  assert.equal(validate({ site: { headline: 'Hi' }, items: [], types: [{ id: 'app' }], journey: [] }), null);
});

test('uploads accept small images only', () => {
  const png = `data:image/png;base64,${Buffer.from('fake png').toString('base64')}`;
  assert.equal(decodeImage(png).extension, 'png');
  assert.ok(decodeImage('data:text/html;base64,PGgxPg==').error);
  assert.ok(decodeImage('data:image/svg+xml;base64,PHN2Zz4=').error, 'SVG can carry scripts, so it is refused');
  const big = `data:image/jpeg;base64,${Buffer.alloc(5 * 1024 * 1024 + 1).toString('base64')}`;
  assert.ok(decodeImage(big).error);
});
