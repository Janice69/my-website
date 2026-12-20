// Everything about the shape of data/content.json lives here, so the server and the tests
// share one set of rules: how old files are upgraded, what visitors may see, and what a
// save must contain.

export const DEFAULT_TYPES = [
  { id: 'app', name: 'Apps', label: 'app', hidden: false },
  { id: 'video', name: 'Videos', label: 'video', hidden: false },
  { id: 'creative', name: 'Creative', label: 'creative', hidden: false }
];

const DEFAULT_SITE = {
  kicker: 'hi, I’m Janice',
  headline: 'A curious builder of',
  headline_em: 'useful and fun things.',
  intro: '',
  avatar: '/janice-avatar-polaroid.jpg',
  now_building: '',
  linkedin: 'https://www.linkedin.com/in/janice-chew-38b26b116/',
  email: '',
  cv: '',
  portfolio_note: 'tap a card to try it live',
  journey_kicker: 'my learning journey',
  journey_headline: 'I didn’t know what I liked,',
  journey_headline_em: 'so I tried things.',
  journey_intro: ''
};

const STATUSES = ['Live', 'In progress', 'Coming soon'];

function text(value, max = 2000) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

// Only web links (and site-relative paths for pictures) are kept, so a saved
// "javascript:" link can never run on a visitor's screen.
export function safeUrl(value, { allowRelative = false } = {}) {
  const url = text(value, 2000).trim();
  if (!url) return '';
  if (allowRelative && url.startsWith('/') && !url.startsWith('//')) return url;
  return /^https?:\/\//i.test(url) ? url : '';
}

function slug(value) {
  return text(value, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function cleanItem(item, index, typeIds) {
  const id = slug(item.id) || `item-${index + 1}`;
  return {
    id,
    title: text(item.title, 120),
    type: typeIds.includes(item.type) ? item.type : typeIds[0],
    status: STATUSES.includes(item.status) ? item.status : 'In progress',
    published: item.published === true,
    summary: text(item.summary, 400),
    image_url: safeUrl(item.image_url, { allowRelative: true }),
    link: safeUrl(item.link),
    github: safeUrl(item.github),
    tags: (Array.isArray(item.tags) ? item.tags : []).map((tag) => text(tag, 40).trim()).filter(Boolean).slice(0, 8)
  };
}

function cleanType(type, index) {
  const id = slug(type.id) || `type-${index + 1}`;
  const name = text(type.name, 40).trim() || id;
  return { id, name, label: text(type.label, 40).trim() || name.toLowerCase(), hidden: type.hidden === true };
}

function cleanStep(step, index) {
  return {
    id: slug(step.id) || `step-${index + 1}`,
    year: text(step.year, 20),
    picked_up: text(step.picked_up, 80),
    title: text(step.title, 120),
    where: text(step.where, 120),
    story: text(step.story, 600),
    learned: text(step.learned, 160),
    highlight: step.highlight === true,
    current: step.current === true
  };
}

function uniqueById(list) {
  const seen = new Set();
  return list.filter((entry) => (seen.has(entry.id) ? false : seen.add(entry.id)));
}

// Upgrades a file from the first version of the site ({ about, projects }) to the current
// shape, so content saved on the live server before this redesign is not lost.
function upgrade(raw) {
  if (Array.isArray(raw.items)) return raw;
  const projects = Array.isArray(raw.projects) ? raw.projects : [];
  return {
    site: {},
    types: DEFAULT_TYPES,
    items: projects.map((project) => ({
      id: project.id || project.slug,
      title: project.title,
      type: project.video_url ? 'video' : 'app',
      status: /deploy|live/i.test(project.status || '') ? 'Live' : 'In progress',
      published: project.published !== false,
      summary: project.summary,
      image_url: project.image_url,
      link: project.demo || project.video_url,
      github: project.github,
      tags: project.tools
    })),
    journey: []
  };
}

// Returns a complete, cleaned copy of the content. Used when reading the file and before
// every save, so nothing unexpected is ever stored or served.
export function normalise(raw) {
  const source = upgrade(raw && typeof raw === 'object' ? raw : {});
  const types = uniqueById((Array.isArray(source.types) && source.types.length ? source.types : DEFAULT_TYPES).map(cleanType));
  const typeIds = types.map((type) => type.id);
  const site = { ...DEFAULT_SITE };
  for (const key of Object.keys(DEFAULT_SITE)) {
    if (typeof source.site?.[key] === 'string') site[key] = text(source.site[key], 600);
  }
  site.avatar = safeUrl(site.avatar, { allowRelative: true }) || DEFAULT_SITE.avatar;
  site.linkedin = safeUrl(site.linkedin);
  site.cv = safeUrl(site.cv, { allowRelative: true });
  site.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email) ? site.email : '';
  return {
    site,
    types,
    items: uniqueById((Array.isArray(source.items) ? source.items : []).map((item, index) => cleanItem(item, index, typeIds))),
    journey: uniqueById((Array.isArray(source.journey) ? source.journey : []).map(cleanStep))
  };
}

// What a visitor may see: published items whose type is not hidden, and only the types
// that still have something to show.
export function publicView(content) {
  const visibleTypes = content.types.filter((type) => !type.hidden);
  const visibleIds = new Set(visibleTypes.map((type) => type.id));
  const items = content.items.filter((item) => item.published && visibleIds.has(item.type));
  const usedTypes = new Set(items.map((item) => item.type));
  return { ...content, types: visibleTypes.filter((type) => usedTypes.has(type.id)), items };
}

export function validate(next) {
  if (!next || typeof next !== 'object') return 'Please send the site content.';
  if (!next.site || typeof next.site.headline !== 'string' || !next.site.headline.trim()) return 'Please give the page a headline.';
  if (!Array.isArray(next.items) || !Array.isArray(next.types) || !Array.isArray(next.journey)) return 'Please send items, types and journey steps.';
  if (next.types.length === 0) return 'Please keep at least one type.';
  return null;
}

const IMAGE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// Turns an uploaded picture ("data:image/png;base64,...") into bytes and a file
// extension, or explains why it was refused. Works on the Node server and on Cloudflare.
export function decodeImage(dataUrl, maxBytes = MAX_UPLOAD_BYTES) {
  const match = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)$/.exec(typeof dataUrl === 'string' ? dataUrl : '');
  if (!match || !IMAGE_TYPES[match[1]]) return { error: 'Please upload a PNG, JPG, WebP or GIF picture.' };
  const binary = atob(match[2]);
  if (binary.length === 0) return { error: 'That picture is empty.' };
  if (binary.length > maxBytes) return { error: `Please use a picture under ${Math.floor(maxBytes / 100000) / 10} MB.` };
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return { bytes, base64: match[2], extension: IMAGE_TYPES[match[1]], contentType: match[1] };
}
