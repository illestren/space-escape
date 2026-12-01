import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, MousePointer2, RotateCw, Rocket, Sparkles } from 'lucide-react';
import { GameSnapshot, GAME_HEIGHT, GAME_WIDTH, SpaceGame } from './game/SpaceGame';

const STAR_FIELD = Array.from({ length: 76 }, (_, index) => ({
  x: (index * 137 + 53) % GAME_WIDTH,
  y: (index * 89 + 29) % GAME_HEIGHT,
  radius: index % 9 === 0 ? 1.8 : index % 4 === 0 ? 1.25 : 0.75,
  opacity: 0.24 + ((index * 7) % 60) / 100,
}));

function SpaceScene({ snapshot }: { snapshot: GameSnapshot }) {
  const { currentPlanet, targetPlanet, ship, hazard, isFlying, landingFlash } = snapshot;
  const trailLength = isFlying ? 52 : 0;
  return (
    <svg viewBox={`0 0 ${GAME_WIDTH} ${GAME_HEIGHT}`} role="img" aria-label="A ship crossing between two planets while avoiding a moving space hazard">
      <defs>
        <radialGradient id="planetA" cx="34%" cy="28%">
          <stop offset="0%" stopColor="#d5f8ff" />
          <stop offset="68%" stopColor="#59baff" />
          <stop offset="100%" stopColor="#275bb9" />
        </radialGradient>
        <radialGradient id="planetB" cx="30%" cy="25%">
          <stop offset="0%" stopColor="#f3dcff" />
          <stop offset="72%" stopColor="#b579ff" />
          <stop offset="100%" stopColor="#6438b8" />
        </radialGradient>
        <radialGradient id="hazardGlow">
          <stop offset="0%" stopColor="#ff63c7" stopOpacity=".5" />
          <stop offset="100%" stopColor="#ff63c7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="trail" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#68e5ff" stopOpacity=".05" />
          <stop offset="100%" stopColor="#68e5ff" stopOpacity=".82" />
        </linearGradient>
        <clipPath id="sceneClip"><rect width={GAME_WIDTH} height={GAME_HEIGHT} rx="22" /></clipPath>
      </defs>
      <g clipPath="url(#sceneClip)">
        <rect width={GAME_WIDTH} height={GAME_HEIGHT} fill="#000" />
        <g className="space-grid">
          <path d="M0 95H1000M0 525H1000M80 0V620M920 0V620" fill="none" stroke="#a7baff" strokeWidth="1" />
          <ellipse cx="500" cy="310" rx="340" ry="235" fill="none" stroke="#a7baff" strokeWidth="1" strokeDasharray="1 10" />
        </g>
        <g className="space-stars">
          {STAR_FIELD.map((star, index) => (
            <circle key={index} cx={star.x} cy={star.y} r={star.radius} fill="#f2f6ff" opacity={star.opacity} />
          ))}
        </g>
        <path className="orbit-path" d={`M ${currentPlanet.x + 48} ${currentPlanet.y} C 410 ${currentPlanet.y - 112}, 590 ${targetPlanet.y - 112}, ${targetPlanet.x - 48} ${targetPlanet.y}`} fill="none" />
        <path className="hazard-orbit" d="M500 72V548" strokeWidth="1.5" />
        <circle className="planet-glow" cx={currentPlanet.x} cy={currentPlanet.y} r="80" fill="#59baff" />
        <circle className="planet-glow" cx={targetPlanet.x} cy={targetPlanet.y} r="80" fill="#b579ff" />
        <circle cx={currentPlanet.x} cy={currentPlanet.y} r="50" fill="none" stroke="#68e5ff" opacity=".38" />
        <circle cx={currentPlanet.x} cy={currentPlanet.y} r="42" fill="url(#planetA)" className="planet-core" />
        <path d={`M${currentPlanet.x - 38} ${currentPlanet.y + 11}q18 -15 38 -5t39 -8`} fill="none" stroke="#275bb9" strokeWidth="7" opacity=".5" />
        <path d={`M${currentPlanet.x - 28} ${currentPlanet.y - 22}q17 -12 35 -2`} fill="none" stroke="#e3fbff" strokeWidth="3" opacity=".4" />
        <circle cx={targetPlanet.x} cy={targetPlanet.y} r="51" className="target-ring" />
        <circle cx={targetPlanet.x} cy={targetPlanet.y} r="42" fill="url(#planetB)" className="planet-core" />
        <path d={`M${targetPlanet.x - 35} ${targetPlanet.y + 7}q18 -13 36 -4t33 -5`} fill="none" stroke="#6438b8" strokeWidth="8" opacity=".5" />
        <path d={`M${targetPlanet.x - 27} ${targetPlanet.y - 21}q16 -10 33 -2`} fill="none" stroke="#fff0ff" strokeWidth="3" opacity=".4" />
        <circle cx={hazard.x} cy={hazard.y} r="58" fill="url(#hazardGlow)" />
        <circle cx={hazard.x} cy={hazard.y} r="25" fill="#ff63c7" opacity=".12" />
        <circle className="hazard-core" cx={hazard.x} cy={hazard.y} r="14" />
        <path className="hazard-cross" d={`M${hazard.x - 7} ${hazard.y - 7}l14 14m0 -14l-14 14`} />
        {trailLength > 0 && (
          <path className="flight-trail" d={`M${ship.x - trailLength} ${ship.y + 13}L${ship.x - 8} ${ship.y + 3}`} stroke="url(#trail)" strokeWidth="4" />
        )}
        <g transform={`translate(${ship.x} ${ship.y})`}>
          <path d="M-9 2L-20 10l12-1" fill="#ff7bc9" opacity=".9" />
          <path d="M-5 0L-16 6l12-2" fill="#ffc0ed" />
          <path className="ship-shadow" d="M-13 7L15 0 1-11Z" transform="translate(1 4)" />
          <path className="ship-body" d="M-13 3L16 0-4-12Z" />
          <path className="ship-window" d="M-2-3L7-1 0-7Z" />
        </g>
        {landingFlash > 0 && (
          <circle className="land-flash" cx={currentPlanet.x} cy={currentPlanet.y} r={56 + (1 - landingFlash) * 36} opacity={landingFlash * 0.28} fill="none" stroke="#68e5ff" strokeWidth="4" />
        )}
      </g>
    </svg>
  );
}

function App() {
  const gameRef = useRef<SpaceGame | null>(null);
  if (!gameRef.current) gameRef.current = new SpaceGame();
  const game = gameRef.current;
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => game.getSnapshot());
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  useEffect(() => {
    let animationFrame = 0;
    let previousTime = 0;
    const tick = (time: number) => {
      if (previousTime) game.update((time - previousTime) / 1000);
      previousTime = time;
      setSnapshot(game.getSnapshot());
      animationFrame = window.requestAnimationFrame(tick);
    };
    animationFrame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [game]);

  const begin = useCallback(() => {
    game.start();
    setSnapshot(game.getSnapshot());
  }, [game]);
  const act = useCallback(() => {
    const phase = snapshotRef.current.phase;
    if (phase === 'ready' || phase === 'crashed') begin();
    else game.launch();
    setSnapshot(game.getSnapshot());
  }, [begin, game]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.code !== 'Enter') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      event.preventDefault();
      act();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [act]);

  const phaseLabel = snapshot.phase === 'ready' ? 'Awaiting launch' : snapshot.phase === 'crashed' ? 'Signal lost' : snapshot.isFlying ? 'Crossing in progress' : 'Flight ready';
  const actionLabel = snapshot.phase === 'crashed' ? 'Try again' : 'Start run';
  const showAction = snapshot.phase !== 'running';

  return (
    <main className="app-shell">
      <div className="game-frame">
        <header className="topbar">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true"><Rocket size={19} strokeWidth={1.8} /></div>
            <div>
              <div className="brand-name">Space Escape</div>
              <div className="brand-caption">A tiny test of timing</div>
            </div>
          </div>
          <div className="top-status"><span className="status-light" /><span>Arcade systems online</span></div>
        </header>

        <div className="game-layout">
          <section className="main-column" aria-label="Space Escape game">
            <div className="intro-row">
              <div>
                <div className="eyebrow">One more crossing</div>
                <h1 className="headline">Find the <em>gap.</em></h1>
              </div>
              <div className="game-index">SE / 01</div>
            </div>

            <div
              className={`arcade ${snapshot.landingFlash > 0 ? 'landing' : ''}`}
              data-testid="game-board"
              onClick={() => snapshot.phase === 'running' && act()}
            >
              <SpaceScene snapshot={snapshot} />
              <div className="scene-topline">
                <div className="scene-chips">
                  <div className="scene-chip">Run <strong>{String(snapshot.score).padStart(2, '0')}</strong></div>
                  <div className="scene-chip">Sector <strong>{String(snapshot.difficultyTier + 1).padStart(2, '0')}</strong></div>
                </div>
                <div className="scene-chip" data-testid="status-game">{phaseLabel}</div>
              </div>
              {snapshot.phase !== 'running' && (
                <div className="scene-center-copy" aria-live="polite">
                  {snapshot.phase === 'ready' ? (
                    <>
                      <div className="state-kicker">Your ship is fueled</div>
                      <div className="state-title">Ready when you are.</div>
                      <div className="state-description">Watch the hazard. Then pick your moment.</div>
                    </>
                  ) : (
                    <>
                      <div className="state-kicker">That was close enough</div>
                      <div className="state-title crash">Space has other plans.</div>
                      <div className="state-description">You made it through {snapshot.score} {snapshot.score === 1 ? 'crossing' : 'crossings'}.</div>
                    </>
                  )}
                </div>
              )}
              {showAction ? (
                <button className="game-action" data-testid={snapshot.phase === 'crashed' ? 'button-retry' : 'button-start'} onClick={(event) => { event.stopPropagation(); begin(); }}>
                  {snapshot.phase === 'crashed' ? <RotateCw aria-hidden="true" /> : <Rocket aria-hidden="true" />}
                  {actionLabel}<ChevronRight aria-hidden="true" />
                </button>
              ) : (
                <div className="running-hint" aria-hidden="true"><kbd>SPACE</kbd> or tap to launch</div>
              )}
            </div>
            <div className="mobile-instructions">Tap the playfield to launch · Avoid the moving hazard</div>
            <div className="footer-row">
              <span>Keep your eyes on the middle</span>
              <span>Quick runs · instant retries</span>
            </div>
          </section>

          <aside className="metrics" aria-label="Run stats and instructions">
            <div className="metric-heading">Flight recorder</div>
            <div className="score-block">
              <div className="metric-label">Current run</div>
              <div className="score-value" data-testid="value-score" aria-live="polite">{snapshot.score}</div>
              <div className="best-line">{snapshot.phase === 'crashed' ? 'Run ended' : 'Crossings survived'}</div>
            </div>
            <div className="score-block">
              <div className="metric-label">Personal best</div>
              <div className="score-value best" data-testid="value-best">{snapshot.bestScore}</div>
              <div className="best-line"><b>{snapshot.bestScore > 0 ? 'Still in range.' : 'A first is waiting.'}</b></div>
            </div>
            <div className="howto">
              <div className="howto-title">A small flight manual</div>
              <div className="instruction"><span className="instruction-icon"><MousePointer2 /></span><span>Tap or click to launch across.</span></div>
              <div className="instruction"><span className="instruction-icon"><ArrowUpRight /></span><span>Space or Enter works too.</span></div>
              <div className="instruction"><span className="instruction-icon"><Sparkles /></span><span>Land clean. Keep your streak.</span></div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default App;
