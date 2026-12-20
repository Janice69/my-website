import React, { useEffect, useState } from 'react';
import { normalise } from '../content.js';
import { IS_PREVIEW, api, asset, goTo, pageHref } from './lib.js';

const STATUSES = ['Live', 'In progress', 'Coming soon'];

function makeId(prefix, title, taken) {
  const base = `${prefix}${(title || 'new').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}` || prefix;
  let id = base; let n = 2;
  while (taken.includes(id)) id = `${base}-${n++}`;
  return id;
}

function move(list, index, by) {
  const next = [...list]; const to = index + by;
  if (to < 0 || to >= next.length) return list;
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
}

// Shrinks a big photo before upload (at most 1600 pixels wide or tall), so pictures load
// fast for visitors and fit the hosting limits. GIFs are kept as they are.
async function pictureData(file) {
  if (file.type === 'image/gif' || typeof createImageBitmap !== 'function') return readAsDataUrl(file);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 900_000) return readAsDataUrl(file);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const png = file.type === 'image/png' ? canvas.toDataURL('image/png') : '';
  return png && png.length < 1_600_000 ? png : canvas.toDataURL('image/jpeg', 0.85);
}

async function uploadPicture(file) {
  const dataUrl = await pictureData(file);
  if (IS_PREVIEW) return dataUrl;
  return (await api('/api/upload', { dataUrl })).url;
}

function Field({ label, hint, wide, children }) {
  return <label className={wide ? 'field wide' : 'field'}><span>{label}{hint && <small> {hint}</small>}</span>{children}</label>;
}

function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault(); setError('');
    try { await api('/api/login', { email, password }); window.location.reload(); } catch (problem) { setError(problem.message); }
  };
  return (
    <div className="admin-page login-page">
      <form className="panel login" onSubmit={submit}>
        <p className="admin-brand">Janice Chew<span>.</span> <small>admin</small></p>
        <h1>Welcome back.</h1>
        <Field label="Email"><input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <Field label="Password"><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
        <button className="btn dark" type="submit">Sign in</button>
        {error && <p className="message error" role="alert">{error}</p>}
        <a href={pageHref('/')}>Back to my site</a>
      </form>
    </div>
  );
}

function ItemsPanel({ content, save, onEdit, onAdd }) {
  const [filter, setFilter] = useState('all');
  const typeName = Object.fromEntries(content.types.map((t) => [t.id, t.name]));
  const count = (id) => content.items.filter((item) => item.type === id).length;
  const rows = content.items.map((item, index) => ({ item, index })).filter(({ item }) => filter === 'all' || item.type === filter);
  return (
    <>
      <div className="admin-title">
        <div><h1>Your items</h1><p>Everything in your portfolio. Use the arrows to change the order.</p></div>
        <button className="btn dark" onClick={onAdd}>+ Add item</button>
      </div>
      <div className="admin-chips" role="group" aria-label="Filter by type">
        <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All · {content.items.length}</button>
        {content.types.map((t) => <button key={t.id} aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}>{t.name} · {count(t.id)}</button>)}
      </div>
      <div className="rows">
        {rows.map(({ item, index }) => (
          <div className="row" key={item.id}>
            <div className="arrows">
              <button aria-label={`Move ${item.title} up`} disabled={index === 0} onClick={() => save({ ...content, items: move(content.items, index, -1) })}>▲</button>
              <button aria-label={`Move ${item.title} down`} disabled={index === content.items.length - 1} onClick={() => save({ ...content, items: move(content.items, index, 1) })}>▼</button>
            </div>
            <div className="thumb">{item.image_url && <img src={asset(item.image_url)} alt="" />}</div>
            <div className="row-text">
              <p className="row-title">{item.title || 'Untitled'}</p>
              <p className="row-meta">{typeName[item.type] || 'No type'} · {item.status}</p>
            </div>
            <span className={item.published ? 'pill on' : 'pill off'}>{item.published ? 'Published' : 'Draft'}</span>
            <button className="btn" onClick={() => onEdit(item.id)}>Edit</button>
          </div>
        ))}
        {rows.length === 0 && <p className="hint">No items here yet.</p>}
      </div>
    </>
  );
}

function ItemEditor({ content, itemId, save, close, setMessage }) {
  const existing = content.items.find((item) => item.id === itemId);
  const [item, setItem] = useState(existing || { id: '', title: '', type: content.types[0]?.id, status: 'In progress', published: false, summary: '', image_url: '', link: '', github: '', tags: [] });
  const [tags, setTags] = useState(item.tags.join(', '));
  const [uploading, setUploading] = useState(false);
  const set = (changes) => setItem({ ...item, ...changes });

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try { set({ image_url: await uploadPicture(file) }); setMessage(''); } catch (problem) { setMessage(problem.message || 'That picture could not be uploaded.'); }
    setUploading(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    const clean = { ...item, tags: tags.split(',').map((t) => t.trim()).filter(Boolean) };
    const items = existing
      ? content.items.map((entry) => (entry.id === existing.id ? clean : entry))
      : [...content.items, { ...clean, id: makeId('', clean.title, content.items.map((e) => e.id)) }];
    if (await save({ ...content, items })) close();
  };

  const remove = async () => {
    if (!window.confirm(`Delete “${item.title || 'this item'}”? This can’t be undone.`)) return;
    if (await save({ ...content, items: content.items.filter((entry) => entry.id !== existing.id) })) close();
  };

  return (
    <form onSubmit={submit} className="editor">
      <button type="button" className="link-button" onClick={close}>← Back to your items</button>
      <div className="admin-title">
        <h1>{item.title || 'New item'}</h1>
        <span className={item.published ? 'pill on' : 'pill off'}>{item.published ? 'Published' : 'Draft'}</span>
      </div>
      <section className="panel form-grid">
        <h2>The basics</h2>
        <Field label="Title"><input value={item.title} onChange={(e) => set({ title: e.target.value })} required /></Field>
        <Field label="Type"><select value={item.type} onChange={(e) => set({ type: e.target.value })}>{content.types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        <Field label="Status"><select value={item.status} onChange={(e) => set({ status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Show it on my site"><select value={item.published ? 'yes' : 'no'} onChange={(e) => set({ published: e.target.value === 'yes' })}><option value="yes">Published</option><option value="no">Draft (only I can see it)</option></select></Field>
        <Field label="One-line summary" wide><textarea rows="3" value={item.summary} onChange={(e) => set({ summary: e.target.value })} placeholder="What it does, and why you made it" /></Field>
      </section>
      <section className="panel">
        <h2>Cover picture</h2>
        <div className="cover-row">
          <div className="cover-preview">{item.image_url ? <img src={asset(item.image_url)} alt="Cover preview" /> : 'No cover yet'}</div>
          <label className="btn upload">{uploading ? 'Uploading…' : 'Upload cover picture'}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => upload(e.target.files?.[0])} /></label>
          {item.image_url && <button type="button" className="link-button" onClick={() => set({ image_url: '' })}>Remove picture</button>}
        </div>
        <p className="hint">PNG, JPG, WebP or GIF. Big photos are shrunk for you. A wide screenshot works best.</p>
      </section>
      <section className="panel form-grid">
        <h2>Links and tags</h2>
        <Field label="Where the card opens" hint="(your app’s link, or the YouTube link for a video)" wide><input type="url" value={item.link} onChange={(e) => set({ link: e.target.value })} placeholder="https://" /></Field>
        <Field label="GitHub link" hint="(optional, not shown on cards yet)" wide><input type="url" value={item.github} onChange={(e) => set({ github: e.target.value })} placeholder="https://github.com/Janice69/..." /></Field>
        <Field label="Tags, separated by commas" wide><input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="AI, Data" /></Field>
      </section>
      <div className="actions">
        {existing && <button type="button" className="btn danger" onClick={remove}>Delete</button>}
        <span className="spacer" />
        <button type="button" className="btn" onClick={close}>Cancel</button>
        <button type="submit" className="btn dark">Save</button>
      </div>
    </form>
  );
}

function TypesPanel({ content, save }) {
  const [types, setTypes] = useState(content.types);
  useEffect(() => setTypes(content.types), [content.types]);
  const count = (id) => content.items.filter((item) => item.type === id).length;
  const update = (index, changes) => setTypes(types.map((t, i) => (i === index ? { ...t, ...changes } : t)));
  const add = () => setTypes([...types, { id: makeId('', 'new type', types.map((t) => t.id)), name: 'New type', label: 'new type', hidden: false }]);
  const remove = (index) => setTypes(types.filter((_, i) => i !== index));
  return (
    <>
      <div className="admin-title">
        <div><h1>Types</h1><p>Every item gets one type. Visitors can filter your portfolio by type, and a type only shows once it has a published item.</p></div>
        <button className="btn" onClick={add}>+ New type</button>
      </div>
      <section className="panel">
        {types.map((type, index) => (
          <div className="type-row" key={type.id}>
            <Field label="Filter name"><input value={type.name} onChange={(e) => update(index, { name: e.target.value })} /></Field>
            <Field label="Card label"><input value={type.label} onChange={(e) => update(index, { label: e.target.value })} /></Field>
            <span className="row-meta">{count(type.id)} {count(type.id) === 1 ? 'item' : 'items'}{type.hidden ? ' · hidden' : ''}</span>
            <button className="btn" onClick={() => update(index, { hidden: !type.hidden })}>{type.hidden ? 'Show' : 'Hide'}</button>
            {count(type.id) === 0 && types.length > 1 && <button className="btn" onClick={() => remove(index)}>Remove</button>}
          </div>
        ))}
        <div className="actions"><span className="spacer" /><button className="btn dark" onClick={() => save({ ...content, types })}>Save types</button></div>
      </section>
    </>
  );
}

const STEP_FIELDS = [
  ['year', 'Year'], ['picked_up', 'Small label', 'e.g. Picked up: Excel'], ['title', 'Title'], ['where', 'Where', 'Job title · company'],
  ['story', 'What happened', null, true], ['learned', 'What I learned', null, true]
];

function JourneyPanel({ content, save }) {
  const [steps, setSteps] = useState(content.journey);
  const [open, setOpen] = useState(null);
  useEffect(() => setSteps(content.journey), [content.journey]);
  const update = (index, changes) => setSteps(steps.map((s, i) => (i === index ? { ...s, ...changes } : s)));
  const add = () => { const id = makeId('j-', String(new Date().getFullYear()), steps.map((s) => s.id)); setSteps([...steps, { id, year: String(new Date().getFullYear()), picked_up: '', title: 'New step', where: '', story: '', learned: '', highlight: false, current: false }]); setOpen(id); };
  return (
    <>
      <div className="admin-title">
        <div><h1>My journey</h1><p>The steps on your journey page, oldest first.</p></div>
        <button className="btn" onClick={add}>+ Add step</button>
      </div>
      <div className="rows">
        {steps.map((step, index) => (
          <div className="panel step-edit" key={step.id}>
            <div className="row bare">
              <div className="arrows">
                <button aria-label={`Move ${step.title} up`} disabled={index === 0} onClick={() => setSteps(move(steps, index, -1))}>▲</button>
                <button aria-label={`Move ${step.title} down`} disabled={index === steps.length - 1} onClick={() => setSteps(move(steps, index, 1))}>▼</button>
              </div>
              <div className="row-text"><p className="row-title">{step.year} · {step.title}</p><p className="row-meta">{step.where}</p></div>
              <button className="btn" aria-expanded={open === step.id} onClick={() => setOpen(open === step.id ? null : step.id)}>{open === step.id ? 'Close' : 'Edit'}</button>
            </div>
            {open === step.id && (
              <div className="form-grid">
                {STEP_FIELDS.map(([key, label, placeholder, long]) => (
                  <Field key={key} label={label} wide={long}>{long ? <textarea rows="3" value={step[key]} onChange={(e) => update(index, { [key]: e.target.value })} /> : <input value={step[key]} placeholder={placeholder || ''} onChange={(e) => update(index, { [key]: e.target.value })} />}</Field>
                ))}
                <label className="check"><input type="checkbox" checked={step.highlight} onChange={(e) => update(index, { highlight: e.target.checked })} /> Turning point (yellow dot)</label>
                <label className="check"><input type="checkbox" checked={step.current} onChange={(e) => update(index, { current: e.target.checked })} /> Where I am now (rust dot)</label>
                <div className="actions wide"><button className="btn danger" onClick={() => { if (window.confirm(`Remove “${step.title}”?`)) setSteps(steps.filter((_, i) => i !== index)); }}>Remove step</button></div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="actions"><span className="spacer" /><button className="btn dark" onClick={() => save({ ...content, journey: steps })}>Save journey</button></div>
    </>
  );
}

const SITE_FIELDS = [
  ['Home page', [['kicker', 'Small handwritten hello'], ['headline', 'Heading'], ['headline_em', 'Heading, slanted part'], ['intro', 'Line under the heading', true], ['now_building', 'Under your picture: “now building: …”'], ['portfolio_note', 'Note beside “Portfolio”']]],
  ['My journey page', [['journey_kicker', 'Small handwritten label'], ['journey_headline', 'Heading'], ['journey_headline_em', 'Heading, slanted part'], ['journey_intro', 'Line under the heading', true]]],
  ['Contact links', [['linkedin', 'LinkedIn link'], ['email', 'Email (leave empty to hide the button)'], ['cv', 'CV link (leave empty to hide the button)']]]
];

function PagePanel({ content, save, setMessage }) {
  const [site, setSite] = useState(content.site);
  useEffect(() => setSite(content.site), [content.site]);
  const upload = async (file) => {
    if (!file) return;
    try { setSite({ ...site, avatar: await uploadPicture(file) }); } catch (problem) { setMessage(problem.message || 'That picture could not be uploaded.'); }
  };
  return (
    <>
      <div className="admin-title"><div><h1>Page text and picture</h1><p>The words around your portfolio.</p></div></div>
      {SITE_FIELDS.map(([heading, fields]) => (
        <section className="panel form-grid" key={heading}>
          <h2>{heading}</h2>
          {fields.map(([key, label, long]) => (
            <Field key={key} label={label} wide={long}>{long ? <textarea rows="3" value={site[key]} onChange={(e) => setSite({ ...site, [key]: e.target.value })} /> : <input value={site[key]} onChange={(e) => setSite({ ...site, [key]: e.target.value })} />}</Field>
          ))}
        </section>
      ))}
      <section className="panel">
        <h2>Your picture</h2>
        <div className="cover-row">
          <div className="cover-preview square"><img src={asset(site.avatar)} alt="Your current picture" /></div>
          <label className="btn upload">Upload a new picture<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => upload(e.target.files?.[0])} /></label>
        </div>
      </section>
      <div className="actions"><span className="spacer" /><button className="btn dark" onClick={() => save({ ...content, site })}>Save page text</button></div>
    </>
  );
}

const SECTIONS = [['items', 'Items'], ['types', 'Types'], ['journey', 'My journey'], ['page', 'Page text and picture']];

export function Admin({ user, content, setContent }) {
  const [section, setSection] = useState('items');
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  if (!user) return <Login />;

  const save = async (next) => {
    setMessage('');
    if (IS_PREVIEW) { setContent(normalise(next)); setMessage('Preview only: changes show here but are not saved.'); return true; }
    try { setContent(await api('/api/content', next, 'PUT')); setMessage('Saved. Your site is updated.'); return true; } catch (problem) { setMessage(problem.message); return false; }
  };
  const signOut = async () => { if (!IS_PREVIEW) await fetch('/api/logout', { method: 'POST' }); window.location.href = pageHref('/'); };
  const choose = (id) => { setSection(id); setEditing(null); setMessage(''); };

  return (
    <div className="admin-page">
      <aside className="sidebar">
        <p className="admin-brand">Janice Chew<span>.</span> <small>admin</small></p>
        <nav aria-label="Admin">
          {SECTIONS.map(([id, label]) => <button key={id} aria-current={section === id ? 'page' : undefined} onClick={() => choose(id)}>{label}</button>)}
          <a href={pageHref('/')} onClick={(e) => { e.preventDefault(); goTo('/'); }}>View my site</a>
          <button onClick={signOut}>Sign out</button>
        </nav>
      </aside>
      <main className="admin-main">
        {IS_PREVIEW && <p className="message">This is a preview. You can click around, but nothing is saved.</p>}
        {section === 'items' && editing === null && <ItemsPanel content={content} save={save} onEdit={setEditing} onAdd={() => setEditing('')} />}
        {section === 'items' && editing !== null && <ItemEditor key={editing} content={content} itemId={editing} save={save} close={() => setEditing(null)} setMessage={setMessage} />}
        {section === 'types' && <TypesPanel content={content} save={save} />}
        {section === 'journey' && <JourneyPanel content={content} save={save} />}
        {section === 'page' && <PagePanel content={content} save={save} setMessage={setMessage} />}
        {message && <p className="message" role="status">{message}</p>}
      </main>
    </div>
  );
}
