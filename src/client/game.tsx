import { useCallback, useEffect, useState } from 'react';
import { BuilderSidebar } from './components/BuilderSidebar';
import { CoasterSummaryPanel } from './components/CoasterSummaryPanel';
import { CoasterScene } from './three/CoasterScene';
import type { PieceKind, TrackPiece } from './types';
import './styles/style.css';

const starterPieces: TrackPiece[] = [
  { id: 1, kind: 'station', x: 0, z: -1, rotation: 1 },
  { id: 2, kind: 'turn', x: 1, z: -1, rotation: 0 },
  { id: 3, kind: 'straight', x: 1, z: 0, rotation: 0 },
  { id: 4, kind: 'turn', x: 1, z: 1, rotation: 1 },
  { id: 5, kind: 'straight', x: 0, z: 1, rotation: 1 },
  { id: 6, kind: 'turn', x: -1, z: 1, rotation: 2 },
  { id: 7, kind: 'straight', x: -1, z: 0, rotation: 0 },
  { id: 8, kind: 'turn', x: -1, z: -1, rotation: 3 },
];

export function Game() {
  const [pieces, setPieces] = useState(starterPieces);
  const [history, setHistory] = useState<TrackPiece[][]>([]);
  const [tool, setTool] = useState<PieceKind>('straight');
  const [rotation, setRotation] = useState(0);
  const [showCar, setShowCar] = useState(false);
  const [eraseMode, setEraseMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [message, setMessage] = useState('');

  const placePiece = useCallback((x: number, z: number) => {
    if (eraseMode) {
      if (!pieces.some((piece) => piece.x === x && piece.z === z)) return;
      setHistory((current) => [...current.slice(-47), pieces]);
      setPieces(pieces.filter((piece) => piece.x !== x || piece.z !== z));
      setMessage('');
      return;
    }

    if (pieces.some((piece) => piece.x === x && piece.z === z)) {
      setMessage('That tile is already in use.');
      return;
    }
    if (pieces.length >= 48) {
      setMessage('Your workshop is full — remove a piece to keep building.');
      return;
    }

    setHistory((current) => [...current.slice(-47), pieces]);
    setPieces([...pieces, { id: Date.now(), kind: tool, x, z, rotation }]);
    setMessage('');
  }, [eraseMode, pieces, rotation, tool]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    setPieces(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    setMessage('');
  }, [history]);

  const rotate = useCallback(() => setRotation((current) => (current + 1) % 4), []);
  const selectTool = useCallback((kind: PieceKind) => {
    setTool(kind);
    setEraseMode(false);
  }, []);
  const toggleErase = useCallback(() => setEraseMode((current) => !current), []);
  const resetIsland = useCallback(() => {
    setPieces(starterPieces);
    setHistory([]);
    setShowCar(false);
    setEraseMode(false);
    setZoom(1);
    setMessage('');
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return;
      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        rotate();
      }
      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rotate, undo]);

  const isModified = history.length > 0;
  const trackCount = pieces.filter((piece) => piece.kind !== 'station').length;
  const stationCount = pieces.filter((piece) => piece.kind === 'station').length;

  return (
    <main className="workshop-shell">
      <header className="topbar">
        <a className="brand" href="#workshop" aria-label="Tiny Tracks workshop home">
          <span className="brand-mark"><i /><i /><i /></span>
          <span className="brand-name">tiny tracks<span>COASTER WORKSHOP</span></span>
        </a>
        <div className="topbar-center"><span className="status-dot" /> UNSAVED WORKSHOP</div>
        <div className="topbar-actions">
          <button className="quiet-button" onClick={undo} disabled={history.length === 0} title="Undo last change (Backspace)">
            <span className="undo-glyph">↶</span><span>Undo</span>
          </button>
          <span className="avatar">B</span>
        </div>
      </header>

      <div className="workspace">
        <BuilderSidebar
          tool={tool}
          rotation={rotation}
          eraseMode={eraseMode}
          onSelectTool={selectTool}
          onRotate={rotate}
          onToggleErase={toggleErase}
        />

        <section className="builder-area" aria-label="Coaster track builder">
          <div className="canvas-toolbar">
            <div>
              <span className="eyebrow">ISLAND 01 <span className="slash">/</span> WORKBENCH</span>
              <h2>First little coaster</h2>
            </div>
            <div className="canvas-toolbar-right">
              <span className="mode-chip"><span /> BUILD MODE</span>
              <button className="icon-button" onClick={() => setZoom(1)} aria-label="Reset board zoom" title="Reset view">⌖</button>
            </div>
          </div>

          <div className="scene-frame">
            <CoasterScene pieces={pieces} tool={tool} rotation={rotation} showCar={showCar} eraseMode={eraseMode} zoom={zoom} onPlace={placePiece} />
            <div className="scene-badge"><span className="badge-pin">⌖</span><span>ISOMETRIC VIEW</span></div>
            <div className="scene-help"><span className="mouse-icon">⌁</span> {eraseMode ? 'CLICK A PIECE TO ERASE' : 'CLICK AN EMPTY TILE TO PLACE'}</div>
            {message && <div className="scene-message" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss message">×</button></div>}
            <div className="zoom-control" aria-label="Board zoom">
              <button onClick={() => setZoom((current) => Math.max(0.72, current - 0.12))} disabled={zoom <= 0.72} aria-label="Zoom out">−</button>
              <i style={{ transform: `scaleX(${(zoom - 0.72) / 0.73})` }} />
              <button onClick={() => setZoom((current) => Math.min(1.45, current + 0.12))} disabled={zoom >= 1.45} aria-label="Zoom in">+</button>
            </div>
          </div>

          <div className="builder-footer">
            <span><span className="green-dot" /> READY TO BUILD</span>
            <span className="footer-hint">R <span>ROTATE</span><b>·</b> BACKSPACE <span>UNDO</span></span>
          </div>
        </section>

        <CoasterSummaryPanel
          trackCount={trackCount}
          stationCount={stationCount}
          pieceCount={pieces.length}
          isModified={isModified}
          showCar={showCar}
          canReset={!isModified && !showCar && zoom === 1}
          onToggleCar={() => setShowCar((current) => !current)}
          onReset={resetIsland}
        />
      </div>
    </main>
  );
}
