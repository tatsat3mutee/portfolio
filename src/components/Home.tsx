import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Icons } from '../lib/icons';
import { ago, artwork, episodeCount, episodes, fmtTime, repoByName } from '../lib/data';
import { podcast, projects, recognitions, site, type Project } from '../data/site';
import { FeaturedPlayer, PlayButton } from '../player/Player';
import { usePlayer } from '../player/PlayerContext';
import { Platforms, ResumeButton, SocialLinks } from './common';
import { ProjectVisual } from './Visuals';

/* ---------------- Day and night ---------------- */

export type Mode = 'day' | 'night';

/** The page has two sides. Day leads with the engineering, night leads with the poems.
 *  index.html picks the side before first paint; this keeps React in step with it. */
export function useMode(): [Mode, (m: Mode) => void] {
  const [mode, setMode] = useState<Mode>('day');
  useEffect(() => {
    if (document.documentElement.dataset.mode === 'night') setMode('night');
  }, []);
  const change = (m: Mode) => {
    document.documentElement.dataset.mode = m;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', m === 'night' ? '#0c0b0e' : '#f4f6f9');
    try {
      localStorage.setItem('mode', m);
    } catch {
      /* private window: the choice just isn't remembered */
    }
    setMode(m);
  };
  return [mode, change];
}

function Sky({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const next = mode === 'day' ? 'night' : 'day';
  return (
    <button className="sky" onClick={() => onChange(next)} aria-label={`Switch to ${next}`} title={`Switch to ${next}`}>
      <span className="sky-turn">
        <svg className="sun" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" /></svg>
        <svg className="moon" viewBox="0 0 48 48" aria-hidden="true"><path d="M31 8.6A17 17 0 1 0 40.6 28 13.6 13.6 0 0 1 31 8.6Z" /></svg>
      </span>
    </button>
  );
}

/* ---------------- Intro ---------------- */

export function Intro({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const word = (m: Mode, text: string) => (
    <button className="when" aria-pressed={mode === m} onClick={() => onChange(m)}>{text}</button>
  );
  return (
    <header className="intro" id="top">
      <div className="intro-top">
        <div>
          <p className="who">{site.name}</p>
          <nav aria-label="Main">
            <a href="#work">Work</a><a href="#podcast">Poetry</a><a href="#contact">Contact</a>
          </nav>
        </div>
        <Sky mode={mode} onChange={onChange} />
      </div>
      <h1>I build AI agents by {word('day', 'day')} and write poetry by {word('night', 'night')}.</h1>
      <p className="lead">
        I'm a {site.role} working on multi-agent systems, retrieval and tools for developers. When the laptop closes, I
        write and narrate Hindi poems on <a href="/khwaab/">{podcast.name}</a>.
      </p>
      <div className="intro-links">
        <SocialLinks />
        <ResumeButton className="plain" />
      </div>
    </header>
  );
}

/* ---------------- Work ---------------- */

const MARKS: Record<string, ReactNode> = {
  devpulse: <path d="M5 6h14M5 12h14M5 18h8" />,
  ledgerlm: <path d="M6 19V12M12 19V5M18 19v-9" />,
  'mtech-teleco-multiagent-project': <><circle cx="6" cy="12" r="2.4" /><circle cx="18" cy="6" r="2.4" /><circle cx="18" cy="18" r="2.4" /><path d="m8.2 11 7.6-4M8.2 13l7.6 4" /></>,
  'ai-learning': <path d="M12 7c-2-1.6-4.6-2-8-2v13c3.400 0 6 .4 8 2 2-1.600 4.600-2 8-2V5c-3.400 0-6 .4-8 2Zm0 0v13" />,
  IntelliQuery: <><path d="M5 5h14v10h-8l-4 4v-4H5Z" /><path d="M9 10h6" /></>,
};

function Row({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  // the picture is only built once the row has been opened
  const [seen, setSeen] = useState(false);
  const repo = repoByName.get(p.repo.toLowerCase());
  const id = `p-${p.repo}`;
  return (
    <li className={`row${open ? ' open' : ''}`}>
      <h3>
        <button aria-expanded={open} aria-controls={id} onClick={() => { setSeen(true); setOpen((v) => !v); }}>
          <span className="mark" data-p={p.repo}><svg viewBox="0 0 24 24" aria-hidden="true">{MARKS[p.repo]}</svg></span>
          <span className="row-text"><b>{p.name}</b><span>{p.short}</span></span>
          <svg className="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </h3>
      <div className="fold" id={id} role="region" aria-label={p.name} {...(open ? {} : { inert: '' as unknown as boolean })}>
        <div>
          <div className="fold-in">
            <div className="screen">{seen && <ProjectVisual kind={p.visual} />}</div>
            <ul className="points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="with">
              Made with {p.stack.join(', ')}
              {repo && <span suppressHydrationWarning> · updated {ago(repo.pushedAt)}</span>}
            </p>
            <div className="acts">
              {p.live && <a className="go" href={p.live} target="_blank" rel="noopener">{p.liveLabel ?? 'Open it'} <Icons.arrowUpRight /></a>}
              <a className="plain" href={p.code ?? repo?.url ?? `https://github.com/tatsat3mutee/${p.repo}`} target="_blank" rel="noopener" aria-label={`${p.name}: code on GitHub`}><Icons.github /> Code</a>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

/** The one moving thing on the page. It plays only while it is on screen. */
function PortraitBanner() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <a className="banner" href="/portrait/">
      <video ref={ref} src="/portrait/wide.mp4" poster="/portrait/wide.jpg" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <span className="banner-text">
        <span><b>Living Portrait</b><span>Turn your photo into moving text, right in the browser</span></span>
        <span className="go">Try it</span>
      </span>
    </a>
  );
}

export function Work() {
  return (
    <section className="block" id="work">
      <h2>Things I've built</h2>
      <PortraitBanner />
      <ul className="rows">{projects.filter((p) => p.visual !== 'portrait').map((p) => <Row key={p.repo} p={p} />)}</ul>
      <a className="more" href="https://github.com/tatsat3mutee?tab=repositories" target="_blank" rel="noopener">Everything else is on GitHub <Icons.arrowUpRight /></a>
    </section>
  );
}

/* ---------------- Poems ---------------- */

export function Poems({ playerRef }: { playerRef: RefObject<HTMLDivElement> }) {
  const p = usePlayer();
  return (
    <section className="block" id="podcast">
      <h2>Poems I've read aloud</h2>
      <div className="show">
        <img src={artwork(300)} alt="" width={96} height={96} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
        <div>
          <p className="hindi verse" lang="hi">{podcast.taglineHindi}</p>
          <p>{episodeCount}+ Hindi poems on {podcast.name}, written and narrated by me, with a little music under the words.</p>
        </div>
      </div>
      <div ref={playerRef}><FeaturedPlayer label="Newest poem" /></div>
      <ul className="ep-list">
        {episodes.slice(1, 4).map((ep) => (
          <li key={ep.slug} className={`ep${p.isCurrent(ep) ? ' current' : ''}`}>
            <PlayButton ep={ep} size="sm" ghost />
            <div className="ep-main"><b>{ep.title}</b></div>
            <span className="ep-dur">{fmtTime(ep.duration)}</span>
          </li>
        ))}
      </ul>
      <Platforms only={['spotify', 'youtube', 'apple', 'jiosaavn']} />
      <a className="more" href="/khwaab/">All the poems <Icons.arrowRight /></a>
    </section>
  );
}

/* ---------------- About, recognition, contact ---------------- */

export function About() {
  return (
    <section className="block" id="about">
      <h2>A little about me</h2>
      <p>
        My M.Tech dissertation built a team of agents that investigate telecom billing anomalies and explain what caused
        them. On the side I make things I want to use myself, like a digest that curates itself every morning. I like
        systems that explain themselves, and words that don't have to.
      </p>
      <dl className="won">
        {recognitions.map((r) => (
          <div key={r.title}><dt>{r.title}</dt><dd>{r.when}</dd></div>
        ))}
      </dl>
    </section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };
  return (
    <section className="block" id="contact">
      <h2>Say hello</h2>
      <p>Write to me about agents, a tool you're building, or a poem that stayed with you.</p>
      <div className="acts">
        <a className="go" href={`mailto:${site.email}`}>{site.email}</a>
        <button className="plain" onClick={copy} aria-live="polite">{copied ? <><Icons.check /> Copied</> : <><Icons.copy /> Copy</>}</button>
      </div>
    </section>
  );
}
