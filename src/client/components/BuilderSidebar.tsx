import type { PieceKind } from '../types';
import { ToolCard } from './ToolCard';

type BuilderSidebarProps = {
  tool: PieceKind;
  rotation: number;
  eraseMode: boolean;
  onSelectTool: (kind: PieceKind) => void;
  onRotate: () => void;
  onToggleErase: () => void;
};

function RotateIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2m0 4v-4h-4" />
    </svg>
  );
}

export function BuilderSidebar({ tool, rotation, eraseMode, onSelectTool, onRotate, onToggleErase }: BuilderSidebarProps) {
  return (
    <aside className="left-panel">
      <div className="panel-heading">
        <span className="eyebrow">THE TOOL SHED</span>
        <h1>Build your<br />little world.</h1>
        <p>Pick a piece, then place it on the board.</p>
      </div>

      <div className="section-label"><span>TRACK PIECES</span><span className="count-pill">03</span></div>
      <div className="tool-list">
        <ToolCard kind="straight" title="Straight" detail="Simple & dependable" selected={tool === 'straight' && !eraseMode} onSelect={onSelectTool} />
        <ToolCard kind="turn" title="Turn" detail="A gentle quarter bend" selected={tool === 'turn' && !eraseMode} onSelect={onSelectTool} />
        <ToolCard kind="station" title="Station" detail="A place to begin" selected={tool === 'station' && !eraseMode} onSelect={onSelectTool} />
      </div>

      <div className="rotation-card">
        <div className="rotation-copy"><strong>Piece direction</strong><small>Turn before you place</small></div>
        <button className="rotate-button" onClick={onRotate} aria-label="Rotate selected piece 90 degrees" aria-keyshortcuts="R" title="Rotate (R)">
          <RotateIcon /><span>{rotation * 90}°</span>
        </button>
      </div>
      <button className={`erase-button${eraseMode ? ' active' : ''}`} onClick={onToggleErase} aria-pressed={eraseMode}>
        <span className="erase-icon" aria-hidden="true">⌫</span>
        <span><strong>{eraseMode ? 'Erase mode on' : 'Erase a piece'}</strong><small>{eraseMode ? 'Click any placed tile' : 'Remove a tile from the board'}</small></span>
      </button>

      <div className="panel-note">
        <span className="note-spark">✳</span>
        <p><strong>A tiny tip</strong><br />Turns connect on two neighboring sides. Rotate to point them where you want to go.</p>
      </div>
      <div className="left-footer"><span className="tiny-check">✓</span> YOUR WORKSHOP, YOUR RULES</div>
    </aside>
  );
}
