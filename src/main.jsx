import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HomePage, JourneyPage } from './site.jsx';
import { Admin } from './admin.jsx';
import { IS_PREVIEW, currentRoute, goTo, loadContent } from './lib.js';
import './styles.css';
import './admin.css';

function App() {
  const [route, setRoute] = useState(currentRoute());
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const onChange = () => setRoute(currentRoute());
    window.addEventListener('popstate', onChange);
    window.addEventListener('hashchange', onChange);
    return () => { window.removeEventListener('popstate', onChange); window.removeEventListener('hashchange', onChange); };
  }, []);

  useEffect(() => {
    if (IS_PREVIEW) { setUser({ email: 'preview' }); return; }
    fetch('/api/session').then((r) => (r.ok ? r.json() : null)).then((s) => setUser(s?.user ?? null)).catch(() => setUser(null));
  }, []);

  useEffect(() => {
    loadContent(route.page === 'admin').then(setContent).catch(() => setFailed(true));
  }, [user, route.page]);

  // Old addresses from the first version of the site now lead home.
  useEffect(() => {
    if (route.page === 'old') goTo('/', { replace: true });
  }, [route.page]);

  useEffect(() => {
    document.title = route.page === 'journey' ? 'My journey · Janice Chew' : route.page === 'admin' ? 'Admin · Janice Chew' : 'Janice Chew · curious builder';
  }, [route.page]);

  if (failed) return <p className="loading">Sorry, the page could not load. Please refresh in a moment.</p>;
  if (!content) return <p className="loading">Loading…</p>;
  if (route.page === 'admin') return <Admin user={user} content={content} setContent={setContent} />;
  if (route.page === 'journey') return <JourneyPage content={content} />;
  return <HomePage content={content} anchor={route.anchor} />;
}

createRoot(document.getElementById('root')).render(<App />);
