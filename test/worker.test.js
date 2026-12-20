// Runs the Cloudflare version of the server against a stand-in database (Node's built-in
// SQLite), so it can be checked without a Cloudflare account.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { handle, WORKER_MAX_UPLOAD_BYTES } from '../worker/app.js';

function fakeD1() {
  const db = new DatabaseSync(':memory:');
  const statement = (sql, args = []) => ({
    bind: (...values) => statement(sql, values),
    first: async () => db.prepare(sql).get(...args) ?? null,
    run: async () => db.prepare(sql).run(...args)
  });
  return { prepare: (sql) => statement(sql) };
}

function setup() {
  const env = {
    DB: fakeD1(), ADMIN_EMAIL: 'owner@example.com', ADMIN_PASSWORD: 'right-password', SESSION_SECRET: 'test-secret',
    ASSETS: { fetch: async () => new Response('page') }
  };
  const call = (path, { method = 'GET', body, cookie } = {}) => handle(new Request(`https://site.test${path}`, {
    method, body: body === undefined ? undefined : JSON.stringify(body), headers: cookie ? { Cookie: cookie } : {}
  }), env);
  return { env, call };
}

async function signIn(call) {
  const response = await call('/api/login', { method: 'POST', body: { email: 'owner@example.com', password: 'right-password' } });
  assert.equal(response.status, 200);
  return response.headers.get('Set-Cookie').split(';')[0];
}

test('visitors get the starting content without drafts', async () => {
  const { call } = setup();
  const content = await (await call('/api/content')).json();
  assert.ok(content.items.length > 0);
  assert.ok(content.items.every((item) => item.published));
});

test('a wrong password is refused and saving needs sign-in', async () => {
  const { call } = setup();
  assert.equal((await call('/api/login', { method: 'POST', body: { email: 'owner@example.com', password: 'nope' } })).status, 401);
  assert.equal((await call('/api/content', { method: 'PUT', body: {} })).status, 401);
  assert.equal((await call('/api/content', { method: 'PUT', body: {}, cookie: 'janice_admin=123.fake' })).status, 401);
});

test('the owner can save content, and visitors then see it', async () => {
  const { call } = setup();
  const cookie = await signIn(call);
  const content = await (await call('/api/content', { cookie })).json();
  content.site.headline = 'A new heading';
  assert.equal((await call('/api/content', { method: 'PUT', body: content, cookie })).status, 200);
  const visitor = await (await call('/api/content')).json();
  assert.equal(visitor.site.headline, 'A new heading');
});

test('uploaded pictures are stored and served back', async () => {
  const { call } = setup();
  const cookie = await signIn(call);
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const { url } = await (await call('/api/upload', { method: 'POST', body: { dataUrl: png }, cookie })).json();
  const picture = await call(url);
  assert.equal(picture.status, 200);
  assert.equal(picture.headers.get('Content-Type'), 'image/png');
  assert.equal((await call('/uploads/not-a-real-name.png')).status, 404);
  const big = `data:image/jpeg;base64,${Buffer.alloc(WORKER_MAX_UPLOAD_BYTES + 1).toString('base64')}`;
  assert.equal((await call('/api/upload', { method: 'POST', body: { dataUrl: big }, cookie })).status, 400);
});

test('pages that are not the API are handed to the static files', async () => {
  const { call } = setup();
  assert.equal(await (await call('/journey')).text(), 'page');
});
