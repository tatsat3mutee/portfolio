import { useRef } from 'react';
import '../home.css';
import { PlayerProvider } from '../player/PlayerContext';
import { MiniPlayer } from '../player/Player';
import { About, Contact, Intro, Poems, useMode, Work } from '../components/Home';
import episodesData from '../data/episodes.json';
import { fmtDate } from '../lib/data';

export function HomeApp() {
  const [mode, setMode] = useMode();
  const playerRef = useRef<HTMLDivElement>(null);
  const work = <Work key="work" />;
  const poems = <Poems key="poems" playerRef={playerRef} />;
  return (
    <PlayerProvider>
      <a className="skip" href="#work">Skip to content</a>
      <div className="home">
        <Intro mode={mode} onChange={setMode} />
        <main>
          {mode === 'day' ? [work, poems] : [poems, work]}
          <About />
          <Contact />
        </main>
        <footer>
          <span>
            <a href="/khwaab/">Khwaab-e-Surkhaab</a><a href="https://tatsat3mutee.github.io/ai-learning/" target="_blank" rel="noopener">Learn AI</a><a href="/portrait/">Living Portrait</a>
          </span>
          <span>Updated {fmtDate(episodesData.fetchedAt)}</span>
        </footer>
      </div>
      <MiniPlayer watch={playerRef} />
    </PlayerProvider>
  );
}
