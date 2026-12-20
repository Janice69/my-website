import React, { useEffect, useState } from 'react';
import { asset, goTo, pageHref } from './lib.js';

function Link({ to, anchor, className, children, ...rest }) {
  const onClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    goTo(to, { anchor });
    if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }));
    else window.scrollTo(0, 0);
  };
  return <a href={pageHref(to, anchor)} className={className} onClick={onClick} {...rest}>{children}</a>;
}

function Header({ current }) {
  return (
    <header className="site-header">
      <Link to="/" className="brand">Janice Chew<span>.</span></Link>
      <nav aria-label="Main">
        <Link to="/" anchor="built">Portfolio</Link>
        <Link to="/journey" aria-current={current === 'journey' ? 'page' : undefined}>My journey</Link>
        <Link to="/" anchor="contact" className="hello">Say hello</Link>
      </nav>
    </header>
  );
}

const Duck = () => <svg width="64" height="48" viewBox="0 0 64 48"><g fill="#FAF7F0" stroke="#2B2A28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M44 46v-6M36 46v-6"/><ellipse cx="34" cy="31" rx="18" ry="10"/><circle cx="48" cy="17" r="8"/><path d="M55 16l7 2-7 3" fill="#E8B04A"/><path d="M24 28c4 3 10 3 14 0"/></g><circle cx="50" cy="15" r="1.4" fill="#2B2A28"/></svg>;
const Dog = () => <svg width="80" height="52" viewBox="0 0 80 52"><g fill="#FAF7F0" stroke="#2B2A28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 28c-4-3-6-9-4-15"/><path d="M20 36v12M27 38v10M42 38v10M49 36v12"/><ellipse cx="34" cy="30" rx="18" ry="10"/><path d="M46 24c2-8 6-13 12-13c5 0 8 3 9 7l7 2c2 1 2 6 0 7l-9 1c-3 3-8 4-12 2c-3-1-6-3-7-6z"/><path d="M53 12c-5 1-7 9-4 15c3-1 5-8 4-15z" fill="#C9A27A"/><path d="M66 27c-2 2-5 2-7 1"/></g><circle cx="74.5" cy="21.5" r="2" fill="#2B2A28"/><circle cx="60" cy="17.5" r="1.5" fill="#2B2A28"/></svg>;
const Bunny = () => <svg width="56" height="52" viewBox="0 0 56 52"><g fill="#FAF7F0" stroke="#2B2A28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="38" cy="10" rx="3.5" ry="9"/><ellipse cx="45" cy="11" rx="3.5" ry="9" transform="rotate(15 45 11)"/><ellipse cx="26" cy="38" rx="15" ry="11"/><circle cx="42" cy="27" r="8"/><circle cx="10" cy="36" r="4"/><path d="M22 50h6M32 50h6"/></g><circle cx="45" cy="26" r="1.3" fill="#2B2A28"/></svg>;

function Walkers() {
  return (
    <div className="walkers" aria-hidden="true">
      <div className="walker" style={{ left: '12%' }}><Duck /></div>
      <div className="walker w2" style={{ left: '48%' }}><Dog /></div>
      <div className="walker w3" style={{ left: '80%' }}><Bunny /></div>
    </div>
  );
}

function Contact({ site }) {
  return (
    <section id="contact" className="contact">
      <h2>Let’s build something <em>useful.</em></h2>
      <div className="buttons">
        {site.linkedin && <a className="button dark" href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
        {site.email && <a className="button" href={`mailto:${site.email}`}>Email</a>}
        {site.cv && <a className="button" href={asset(site.cv)} target="_blank" rel="noopener noreferrer">CV</a>}
      </div>
    </section>
  );
}

function Card({ item, typeLabel }) {
  const isVideo = item.type === 'video';
  const tone = item.status === 'Live' ? 'live' : 'wip';
  const body = (
    <>
      <div className={`cover ${isVideo && !item.image_url ? 'is-video' : ''}`}>
        {item.image_url
          ? <img src={asset(item.image_url)} alt={`${item.title} screenshot`} loading="lazy" />
          : isVideo
            ? <svg width="52" height="52" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="none" stroke="#FAF7F0" strokeWidth="2"/><path d="M23 18l15 10-15 10z" fill="#FAF7F0"/></svg>
            : <span className="cover-initial" aria-hidden="true">{item.title.slice(0, 1)}</span>}
      </div>
      <p className={`status ${tone}`}>{item.status.toLowerCase()} · {typeLabel}</p>
      <h3>{item.title}</h3>
      <p className="summary">{item.summary}</p>
      <div className="card-foot">
        <p className="tags">{item.tags.join(' · ')}</p>
        {item.link && <span className="cta">{isVideo ? 'Watch' : 'Open'} ↗<span className="sr-only"> (opens in a new tab)</span></span>}
      </div>
    </>
  );
  return item.link
    ? <a className="card" href={item.link} target="_blank" rel="noopener noreferrer">{body}</a>
    : <div className="card">{body}</div>;
}

function Portfolio({ content }) {
  const [filter, setFilter] = useState('all');
  const labels = Object.fromEntries(content.types.map((type) => [type.id, type.label]));
  const shown = filter === 'all' ? content.items : content.items.filter((item) => item.type === filter);
  const chips = [{ id: 'all', name: 'All' }, ...content.types];
  return (
    <section id="built" className="portfolio">
      <div className="section-title">
        <h2>Portfolio</h2>
        {content.site.portfolio_note && <span className="note">{content.site.portfolio_note}</span>}
      </div>
      {content.types.length > 1 && (
        <div className="chips" role="group" aria-label="Filter by type">
          {chips.map((chip) => (
            <button key={chip.id} type="button" aria-pressed={filter === chip.id} onClick={() => setFilter(chip.id)}>{chip.name}</button>
          ))}
        </div>
      )}
      <div className="cards">
        {shown.map((item) => <Card key={item.id} item={item} typeLabel={labels[item.type] || ''} />)}
      </div>
      {shown.length === 0 && <p className="empty">Nothing here yet. Check back soon.</p>}
    </section>
  );
}

export function HomePage({ content, anchor }) {
  const { site } = content;
  useEffect(() => {
    if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
  }, [anchor]);
  return (
    <div className="site">
      <div className="grid-paper">
        <div className="wrap">
          <Header current="home" />
          <section id="top" className="hero">
            <div className="hero-copy">
              <p className="kicker">{site.kicker}</p>
              <h1>{site.headline} <em>{site.headline_em}</em></h1>
              {site.intro && <p className="intro">{site.intro}</p>}
              <div className="buttons">
                <Link to="/" anchor="built" className="button dark">See what I’ve built</Link>
                {site.linkedin && <a className="button" href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
              </div>
            </div>
            <div className="hero-photo">
              <figure className="polaroid">
                <div className="tape" />
                <div className="photo"><img src={asset(site.avatar)} alt="Illustration of Janice winking at her laptop" /></div>
                {site.now_building && <figcaption>now building: {site.now_building}</figcaption>}
              </figure>
            </div>
          </section>
          <Walkers />
        </div>
      </div>
      <main className="wrap">
        <Portfolio content={content} />
        <Contact site={site} />
      </main>
    </div>
  );
}

export function JourneyPage({ content }) {
  const { site, journey } = content;
  return (
    <div className="site">
      <div className="grid-paper">
        <div className="wrap">
          <Header current="journey" />
          <section className="journey-hero">
            <p className="kicker">{site.journey_kicker}</p>
            <h1>{site.journey_headline} <em>{site.journey_headline_em}</em></h1>
            {site.journey_intro && <p className="intro">{site.journey_intro}</p>}
          </section>
        </div>
      </div>
      <main className="wrap">
        <ol className="timeline">
          {journey.map((step) => (
            <li key={step.id} className={step.current ? 'is-current' : step.highlight ? 'is-highlight' : ''}>
              <p className="when">{step.year}</p>
              <div className="rail" aria-hidden="true"><span className="dot" /><span className="line" /></div>
              <div className="step">
                {step.picked_up && <p className="picked">{step.picked_up}</p>}
                <h2>{step.title}</h2>
                {step.where && <p className="where">{step.where}</p>}
                {step.story && <p className="story">{step.story}</p>}
                {step.learned && <p className="learned">what I learned: {step.learned}</p>}
              </div>
            </li>
          ))}
        </ol>
        <section className="contact">
          <h2 className="smaller">See what it turned into.</h2>
          <Link to="/" anchor="built" className="button dark">Go to my portfolio</Link>
        </section>
      </main>
    </div>
  );
}
