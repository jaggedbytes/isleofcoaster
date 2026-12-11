type CoasterSummaryPanelProps = {
  trackCount: number;
  stationCount: number;
  pieceCount: number;
  isModified: boolean;
  showCar: boolean;
  canReset: boolean;
  onToggleCar: () => void;
  onReset: () => void;
};

export function CoasterSummaryPanel({
  trackCount,
  stationCount,
  pieceCount,
  isModified,
  showCar,
  canReset,
  onToggleCar,
  onReset,
}: CoasterSummaryPanelProps) {
  return (
    <aside className="right-panel">
      <div className="right-heading"><span className="eyebrow">YOUR COASTER</span><span className="live-indicator">LIVE</span></div>
      <div className="coaster-card">
        <div className="coaster-card-top"><span className="track-stamp">01</span><span className="card-scribble">✳</span></div>
        <h3>Untitled<br />adventure</h3>
        <span className="draft-label">A WORK IN PROGRESS</span>
        <div className="card-track-art" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </div>

      <div className="stats-block">
        <div className="section-label"><span>BUILD STATS</span><span>↗</span></div>
        <div className="stat-row"><span>Track pieces</span><strong>{trackCount.toString().padStart(2, '0')}<small> / 48</small></strong></div>
        <div className="stat-row"><span>Stations</span><strong>{stationCount.toString().padStart(2, '0')}</strong></div>
        <div className="progress-track"><span style={{ width: `${Math.min((trackCount / 48) * 100, 100)}%` }} /></div>
        <p className="stats-caption">{isModified ? `${pieceCount} pieces on your island. Keep building.` : 'Your little loop is ready for a ride.'}</p>
      </div>

      <div className={`car-card${showCar ? ' car-card-on' : ''}`}>
        <div className="car-art" aria-hidden="true">
          <svg viewBox="0 0 62 48"><path d="m12 30 5-13h24l9 13v8H12zM20 17l4-8h13l4 8M18 30h26M22 38a4 4 0 1 0 0 .1M41 38a4 4 0 1 0 0 .1" /><path d="M27 12v5M34 12v5" /></svg>
        </div>
        <div className="car-copy"><strong>Test car</strong><small>{showCar ? 'Cruising your little loop' : 'A little ride-along'}</small></div>
        <button className={`toggle${showCar ? ' on' : ''}`} onClick={onToggleCar} aria-label={`${showCar ? 'Hide' : 'Show'} test car`} aria-pressed={showCar}><span /></button>
      </div>

      <button className="reset-button" onClick={onReset} disabled={!canReset}>Reset this island <span>↺</span></button>
      <div className="right-footer"><span>BUILT ONE PIECE AT A TIME</span><span>♡</span></div>
    </aside>
  );
}
