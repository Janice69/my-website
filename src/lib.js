// Small helpers shared by the public pages and the admin area.
import { normalise, publicView } from '../content.js';

// The preview build (npm run build:preview) has no server behind it: it reads the starting
// content bundled into the page, uses "#/journey" style addresses, and the admin area
// shows changes without saving them.
export const IS_PREVIEW = import.meta.env.VITE_PREVIEW === '1';

const PAGES = { '/': 'home', '/journey': 'journey', '/admin': 'admin', '/about': 'old', '/projects': 'old' };

export function currentRoute() {
  if (IS_PREVIEW) {
    const hash = window.location.hash;
    if (hash.startsWith('#/')) return { page: PAGES[hash.slice(1).replace(/\/$/, '')] || 'home', anchor: '' };
    return { page: 'home', anchor: hash.slice(1) };
  }
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const page = PAGES[path] || (path.startsWith('/projects/') ? 'old' : 'home');
  return { page, anchor: window.location.hash.slice(1) };
}

// The address of a page (and optional section) in this build.
export function pageHref(path, anchor = '') {
  if (IS_PREVIEW) return path === '/' ? (anchor ? `#${anchor}` : '#') : `#${path}`;
  return anchor ? `${path}#${anchor}` : path;
}

export function goTo(path, { replace = false, anchor = '' } = {}) {
  const href = pageHref(path, anchor);
  if (replace) window.history.replaceState({}, '', href); else window.history.pushState({}, '', href);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// Site pictures are saved as "/covers/x.jpg"; the preview build lives in a sub-folder.
export function asset(url) {
  if (!url) return '';
  return IS_PREVIEW && url.startsWith('/') && !url.startsWith('//') ? `.${url}` : url;
}

export async function loadContent(forAdmin) {
  if (IS_PREVIEW) {
    const seed = normalise((await import('../data/content.json')).default);
    return forAdmin ? seed : publicView(seed);
  }
  const response = await fetch('/api/content');
  if (!response.ok) throw new Error('content');
  return response.json();
}

export async function api(url, body, method = 'POST') {
  const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
  return result;
}
