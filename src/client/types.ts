export type PieceKind = 'straight' | 'turn' | 'station';
export type TrackPiece = { id: number; kind: PieceKind; x: number; z: number; rotation: number };
export type GridCell = { x: number; z: number };
