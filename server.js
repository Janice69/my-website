import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalise, publicView, validate, decodeImage, MAX_UPLOAD_BYTES } from './content.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const dataDir = path.join(root, 'data');
const contentPath = path.join(dataDir, 'content.json');
const uploadsDir = path.join(dataDir, 'uploads');
const distDir = path.join(root, 'dist');
const sessions = new Map();

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.pdf': 'application/pdf' };

function readContent() { return normalise(JSON.parse(fs.readFileSync(contentPath, 'utf8'))); }
function writeContent(content) { fs.writeFileSync(contentPath, JSON.stringify(content, null, 2) + '\n', 'utf8'); }
function cookieValue(request, name) { return (request.headers.cookie || '').split(';').map((part) => part.trim().split('=')).find(([key]) => key === name)?.[1]; }
function currentUser(request) { const token = cookieValue(request, 'janice_admin'); return token && sessions.has(token) ? sessions.get(token) : null; }
function send(response, status, body, headers = {}) { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers }); response.end(JSON.stringify(body)); }
function sameSecret(left, right) { const a = Buffer.from(left || ''); const b = Buffer.from(right || ''); return a.length === b.length && crypto.timingSafeEqual(a, b); }

function readBody(request, limit = 2_000_000) {
  return new Promise((resolve, reject) => {
    let raw = '';
    request.on('data', (chunk) => { raw += chunk; if (raw.length > limit) { reject(new Error('That request is too large.')); request.destroy(); } });
    request.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    request.on('error', reject);
  });
}

// Serves a file only if it sits inside the given folder, so "../" tricks can't reach
// anything else on the server.
function fileInside(folder, requested) {
  const filePath = path.normalize(path.join(folder, decodeURIComponent(requested)));
  return filePath.startsWith(folder + path.sep) && fs.existsSync(filePath) && fs.statSync(filePath).isFile() ? filePath : null;
}

function sendFile(response, filePath) {
  response.writeHead(200, { 'Content-Type': types[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
  response.end(fs.readFileSync(filePath));
}

const server = http.createServer(async (request, response) => {
  try {
    const url = request.url.split('?')[0];
    if (url === '/api/session' && request.method === 'GET') return send(response, 200, { user: currentUser(request) });
    if (url === '/api/login' && request.method === 'POST') {
      const body = await readBody(request);
      if (!process.env.ADMIN_PASSWORD) return send(response, 500, { error: 'ADMIN_PASSWORD is not configured on the server.' });
      if (!sameSecret(body.email, process.env.ADMIN_EMAIL || 'janice@example.com') || !sameSecret(body.password, process.env.ADMIN_PASSWORD)) return send(response, 401, { error: 'That email or password is not correct.' });
      const token = crypto.randomBytes(32).toString('hex'); sessions.set(token, { email: body.email });
      return send(response, 200, { user: { email: body.email } }, { 'Set-Cookie': `janice_admin=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800` });
    }
    if (url === '/api/logout' && request.method === 'POST') { const token = cookieValue(request, 'janice_admin'); if (token) sessions.delete(token); return send(response, 200, { ok: true }, { 'Set-Cookie': 'janice_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' }); }
    if (url === '/api/content' && request.method === 'GET') { const content = readContent(); return send(response, 200, currentUser(request) ? content : publicView(content)); }
    if (url === '/api/content' && request.method === 'PUT') {
      if (!currentUser(request)) return send(response, 401, { error: 'Please sign in first.' });
      const next = await readBody(request);
      const problem = validate(next);
      if (problem) return send(response, 400, { error: problem });
      writeContent(normalise(next));
      return send(response, 200, readContent());
    }
    if (url === '/api/upload' && request.method === 'POST') {
      if (!currentUser(request)) return send(response, 401, { error: 'Please sign in first.' });
      const body = await readBody(request, Math.ceil(MAX_UPLOAD_BYTES * 1.4) + 1000);
      const image = decodeImage(body.dataUrl);
      if (image.error) return send(response, 400, { error: image.error });
      fs.mkdirSync(uploadsDir, { recursive: true });
      const name = `${crypto.randomBytes(12).toString('hex')}.${image.extension}`;
      fs.writeFileSync(path.join(uploadsDir, name), image.bytes);
      return send(response, 200, { url: `/uploads/${name}` });
    }
    if (request.method !== 'GET') return send(response, 404, { error: 'Not found' });
    if (url.startsWith('/uploads/')) { const filePath = fileInside(uploadsDir, url.slice('/uploads/'.length)); return filePath ? sendFile(response, filePath) : send(response, 404, { error: 'Not found' }); }
    const filePath = (url !== '/' && fileInside(distDir, url)) || path.join(distDir, 'index.html');
    return sendFile(response, filePath);
  } catch (error) { send(response, 500, { error: error.message || 'Server error' }); }
});

server.listen(port, () => console.log(`Janice portfolio running at http://localhost:${port}`));
