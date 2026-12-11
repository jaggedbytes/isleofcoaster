import type { PieceKind } from '../types';

type ToolCardProps = {
  kind: PieceKind;
  title: string;
  detail: string;
  selected: boolean;
  onSelect: (kind: PieceKind) => void;
};

function PieceIcon({ kind }: { kind: PieceKind }) {
  if (kind === 'station') {
    return (
      <svg viewBox="0 0 48 40" aria-hidden="true">
        <path d="M8 15 24 6l16 9-16 9-16-9Z" />
        <path d="M12 18v12l12 7 12-7V18M24 24v13M8 15v7l16 9 16-9v-7M17 11l16 9" />
      </svg>
    );
  }

  if (kind === 'turn') {
    return (
      <svg viewBox="0 0 48 40" aria-hidden="true">
        <path d="M8 32h10c8 0 12-4 12-12V8M13 32h5c5 0 7-2 7-7V8M8 27h10c5 0 7-2 7-7V8" />
        <path d="M14 32v-5M19 31v-5M24 27h5M25 22h5M30 17h5M30 12h5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 40" aria-hidden="true">
      <path d="M14 6v28M21 6v28M27 6v28M34 6v28" />
      <path d="M14 9h20M14 16h20M14 23h20M14 30h20" />
    </svg>
  );
}

export function ToolCard({ kind, title, detail, selected, onSelect }: ToolCardProps) {
  return (
    <button
      className={`tool-card${selected ? ' selected' : ''}`}
      onClick={() => onSelect(kind)}
      aria-pressed={selected}
    >
      <span className="tool-art"><PieceIcon kind={kind} /></span>
      <span className="tool-copy"><strong>{title}</strong><small>{detail}</small></span>
      {selected && <span className="selection-dot" aria-hidden="true" />}
    </button>
  );
}
