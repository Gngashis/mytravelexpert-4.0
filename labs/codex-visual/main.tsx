import React from 'react';
import { createRoot } from 'react-dom/client';
import { CinematicRegionFeature } from '../../src/components/codex-visual/CinematicRegionFeature';
import './study.css';

const StudyPage: React.FC = () => (
  <main className="codex-study">
    <header className="codex-study__masthead">
      <a className="codex-study__brand" href="/">
        <span className="codex-study__seal" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="18.5" />
            <path d="m7 26 8-10 4 5 5-8 9 13M10 30h20" />
            <circle cx="24" cy="10" r="1.25" />
          </svg>
        </span>
        <span>
          <strong>MYTRAVELEXPERT</strong>
          <small>Eastern Himalayan field guide</small>
        </span>
      </a>
      <span className="codex-study__edition">VOL. 01&nbsp; / &nbsp;THE ASCENT</span>
      <a className="codex-study__desk" href="/contact">
        Bagdogra desk <span aria-hidden="true">↗</span>
      </a>
    </header>

    <CinematicRegionFeature />

    <footer className="codex-study__footer">
      <span>Stories shaped by altitude, light and local knowledge.</span>
      <span>27°42′ N&nbsp; / &nbsp;88°36′ E</span>
    </footer>
  </main>
);

createRoot(document.getElementById('codex-root')!).render(
  <React.StrictMode>
    <StudyPage />
  </React.StrictMode>
);
