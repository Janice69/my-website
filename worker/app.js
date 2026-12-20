// The site's server for Cloudflare Workers. It does the same jobs as server.js (sign in,
// read and save content, picture uploads), but keeps everything in the Cloudflare D1
// database bound as env.DB, because a Worker can't write files. Pages and pictures in
// dist/ are served by Cloudflare's static assets (env.ASSETS).
import seed from '../data/content.json' with { type: 'json' };
import { normalise, publicView, validate, decodeImage } from '../content.js';

// D1 keeps each row under 2 MB, and pictures are stored as base64 text (a third bigger),
// so one picture can be about 1.4 MB. The admin area shrinks big pictures before sending.
export const WORKER_MAX_UPLOAD_BYTES = 1_400_000;
const SESSION_HOURS = 8;
const COOKIE = 'janice_admin';

const SETUP = [
  'CREATE TABLE IF NOT EXISTS site_v2_content (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL, updated_at TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS site_v2_uploads (name TEXT PRIMARY KEY, content_type TEXT NOT NULL, base64 TEXT NOT NULL, created_at TEXT NOT NULL)'
];

async function ensureTables(db) {
  for (const sql of SETUP) await db.prepare(sql).run();
}

async function readContent(db) {
  const row = await db.prepare('SELECT json FROM site_v2_content WHERE id = 1').first();
  return normalise(row ? JSON.parse(row.json) : seed);
}

async function writeContent(db, content) {
  await db.prepare('INSERT INTO site_v2_content (id, json, updated_at) VALUES (1, ?1, ?2) ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at')
    .bind(JSON.stringify(content), new Date().toISOString()).run();
}

function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
}

const encoder = new TextEncoder();

async function hmac(secret, text) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
  return Array.from(signature, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// Compares two secrets without leaking how much of them matched.
async function sameSecret(secret, left, right) {
  const [a, b] = await Promise.all([hmac(secret, `cmp:${left ?? ''}`), hmac(secret, `cmp:${right ?? ''}`)]);
  let difference = 0;
  for (let i = 0; i < a.length; i += 1) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

// A session is "expiry.signature", signed with SESSION_SECRET, so no session list is needed.
async function makeSession(env) {
  const expires = Date.now() + SESSION_HOURS * 3600 * 1000;
  return `${expires}.${await hmac(env.SESSION_SECRET, `session:${expires}`)}`;
}

async function isSignedIn(request, env) {
  const token = (request.headers.get('Cookie') || '').split(';').map((part) => part.trim().split('=')).find(([name]) => name === COOKIE)?.[1];
  if (!token || !env.SESSION_SECRET) return false;
  const [expires, signature] = token.split('.');
  if (!(Number(expires) > Date.now())) return false;
  return sameSecret(env.SESSION_SECRET, signature, await hmac(env.SESSION_SECRET, `session:${expires}`));
}

async function readJson(request, limit) {
  const text = await request.text();
  if (text.length > limit) throw Object.assign(new Error('That request is too large.'), { status: 413 });
  try { return JSON.parse(text || '{}'); } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}

function randomName(extension) {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return `${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}.${extension}`;
}

export async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  try {
    if (path.startsWith('/api/') || path.startsWith('/uploads/')) await ensureTables(env.DB);

    if (path === '/api/session' && method === 'GET') return json(200, { user: (await isSignedIn(request, env)) ? { email: 'admin' } : null });

    if (path === '/api/login' && method === 'POST') {
      const body = await readJson(request, 10_000);
      if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json(500, { error: 'The admin password is not set up on Cloudflare yet.' });
      const emailOk = await sameSecret(env.SESSION_SECRET, String(body.email || '').toLowerCase(), String(env.ADMIN_EMAIL || '').toLowerCase());
      const passwordOk = await sameSecret(env.SESSION_SECRET, body.password, env.ADMIN_PASSWORD);
      if (!emailOk || !passwordOk) return json(401, { error: 'That email or password is not correct.' });
      return json(200, { user: { email: 'admin' } }, { 'Set-Cookie': `${COOKIE}=${await makeSession(env)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_HOURS * 3600}` });
    }

    if (path === '/api/logout' && method === 'POST') return json(200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0` });

    if (path === '/api/content' && method === 'GET') {
      const content = await readContent(env.DB);
      return json(200, (await isSignedIn(request, env)) ? content : publicView(content));
    }

    if (path === '/api/content' && method === 'PUT') {
      if (!(await isSignedIn(request, env))) return json(401, { error: 'Please sign in first.' });
      const next = await readJson(request, 1_000_000);
      const problem = validate(next);
      if (problem) return json(400, { error: problem });
      await writeContent(env.DB, normalise(next));
      return json(200, await readContent(env.DB));
    }

    if (path === '/api/upload' && method === 'POST') {
      if (!(await isSignedIn(request, env))) return json(401, { error: 'Please sign in first.' });
      const body = await readJson(request, Math.ceil(WORKER_MAX_UPLOAD_BYTES * 1.4) + 1000);
      const image = decodeImage(body.dataUrl, WORKER_MAX_UPLOAD_BYTES);
      if (image.error) return json(400, { error: image.error });
      const name = randomName(image.extension);
      await env.DB.prepare('INSERT INTO site_v2_uploads (name, content_type, base64, created_at) VALUES (?1, ?2, ?3, ?4)')
        .bind(name, image.contentType, image.base64, new Date().toISOString()).run();
      return json(200, { url: `/uploads/${name}` });
    }

    if (path.startsWith('/uploads/') && method === 'GET') {
      const name = path.slice('/uploads/'.length);
      if (!/^[a-f0-9]{24}\.(png|jpg|webp|gif)$/.test(name)) return json(404, { error: 'Not found' });
      const row = await env.DB.prepare('SELECT content_type, base64 FROM site_v2_uploads WHERE name = ?1').bind(name).first();
      if (!row) return json(404, { error: 'Not found' });
      const bytes = Uint8Array.from(atob(row.base64), (char) => char.charCodeAt(0));
      return new Response(bytes, { headers: { 'Content-Type': row.content_type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable' } });
    }

    if (path.startsWith('/api/')) return json(404, { error: 'Not found' });
    return env.ASSETS.fetch(request);
  } catch (error) {
    return json(error.status || 500, { error: error.status ? error.message : 'Something went wrong on the server.' });
  }
}

export default { fetch: handle };
