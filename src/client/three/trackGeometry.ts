import * as THREE from 'three';
import type { GridCell, PieceKind, TrackPiece } from '../types';

export const palette = {
  ink: 0x28483e,
  rail: 0x42694f,
  railLight: 0x789472,
  tie: 0xb8a982,
  preview: 0x6cba76,
  blocked: 0xd77861,
  station: 0xc98d56,
};

export function line(points: THREE.Vector3[], color: number, opacity = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, depthTest: true });
  return new THREE.Line(geometry, material);
}

export function lineSegments(points: THREE.Vector3[], color: number, opacity = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, depthTest: true });
  return new THREE.LineSegments(geometry, material);
}

export function clearGroup(group: THREE.Group) {
  group.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.LineSegments) {
      object.geometry.dispose();
      const material = object.material;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else material.dispose();
    }
  });
  group.clear();
}

export function trackPath(kind: PieceKind, rotation: number, steps = 24) {
  if (kind === 'turn') {
    const points: THREE.Vector2[] = [];
    const center = new THREE.Vector2(-0.5, 0.5);
    for (let index = 0; index <= steps; index += 1) {
      const angle = (-Math.PI / 2) + (index / steps) * (Math.PI / 2);
      points.push(new THREE.Vector2(center.x + Math.cos(angle) * 0.5, center.y + Math.sin(angle) * 0.5));
    }
    const angle = rotation * Math.PI / 2;
    return points.map((point) => new THREE.Vector2(
      point.x * Math.cos(angle) - point.y * Math.sin(angle),
      point.x * Math.sin(angle) + point.y * Math.cos(angle),
    ));
  }

  const points: THREE.Vector2[] = [];
  for (let index = 0; index <= steps; index += 1) {
    points.push(new THREE.Vector2(0, -0.5 + index / steps));
  }
  const angle = rotation * Math.PI / 2;
  return points.map((point) => new THREE.Vector2(
    point.x * Math.cos(angle) - point.y * Math.sin(angle),
    point.x * Math.sin(angle) + point.y * Math.cos(angle),
  ));
}

function rotatedPoint(x: number, z: number, rotation: number) {
  const angle = rotation * Math.PI / 2;
  return new THREE.Vector2(x * Math.cos(angle) - z * Math.sin(angle), x * Math.sin(angle) + z * Math.cos(angle));
}

export function createTrack(piece: TrackPiece, tint = palette.rail, opacity = 1) {
  const group = new THREE.Group();
  const path = trackPath(piece.kind, piece.rotation);
  const railPoints: THREE.Vector3[][] = [[], []];
  const ties: THREE.Vector3[] = [];

  for (let index = 0; index < path.length; index += 1) {
    const current = path[index];
    const previous = path[Math.max(index - 1, 0)];
    const next = path[Math.min(index + 1, path.length - 1)];
    const tangent = new THREE.Vector2(next.x - previous.x, next.y - previous.y).normalize();
    const normal = new THREE.Vector2(-tangent.y, tangent.x);
    for (const [railIndex, side] of [-1, 1].entries()) {
      railPoints[railIndex].push(new THREE.Vector3(
        piece.x + current.x + normal.x * 0.14 * side,
        0.09,
        piece.z + current.y + normal.y * 0.14 * side,
      ));
    }
    if (index % 4 === 0 && index > 0 && index < path.length - 1) {
      ties.push(
        new THREE.Vector3(piece.x + current.x + normal.x * 0.2, 0.075, piece.z + current.y + normal.y * 0.2),
        new THREE.Vector3(piece.x + current.x - normal.x * 0.2, 0.075, piece.z + current.y - normal.y * 0.2),
      );
    }
  }

  const railColor = piece.kind === 'station' ? palette.station : tint;
  group.add(line(railPoints[0], railColor, opacity));
  group.add(line(railPoints[1], railColor, opacity));
  group.add(lineSegments(ties, tint === palette.preview || tint === palette.blocked ? tint : palette.tie, opacity));

  if (piece.kind === 'station') {
    const corners = [
      [-0.43, -0.26], [0.43, -0.26], [0.43, 0.26], [-0.43, 0.26], [-0.43, -0.26],
    ].map(([x, z]) => rotatedPoint(x, z, piece.rotation));
    group.add(line(corners.map((point) => new THREE.Vector3(piece.x + point.x, 0.045, piece.z + point.y)), palette.station, opacity));

    const canopyCorners = [
      [-0.39, -0.25], [0.39, -0.25], [0.39, 0.25], [-0.39, 0.25], [-0.39, -0.25],
    ].map(([x, z]) => rotatedPoint(x, z, piece.rotation));
    group.add(line(canopyCorners.map((point) => new THREE.Vector3(piece.x + point.x, 0.48, piece.z + point.y)), palette.station, opacity));

    const posts: THREE.Vector3[] = [];
    for (const [x, z] of [[-0.39, -0.25], [0.39, -0.25], [-0.39, 0.25], [0.39, 0.25]]) {
      const point = rotatedPoint(x, z, piece.rotation);
      posts.push(new THREE.Vector3(piece.x + point.x, 0.08, piece.z + point.y));
      posts.push(new THREE.Vector3(piece.x + point.x, 0.48, piece.z + point.y));
    }
    group.add(lineSegments(posts, palette.station, opacity));
  }

  return group;
}

export function createErasePreview(cell: GridCell, occupied: boolean) {
  const group = new THREE.Group();
  const color = occupied ? palette.blocked : palette.tie;
  const y = 0.13;
  const corners = [
    new THREE.Vector3(cell.x - 0.45, y, cell.z - 0.45),
    new THREE.Vector3(cell.x + 0.45, y, cell.z - 0.45),
    new THREE.Vector3(cell.x + 0.45, y, cell.z + 0.45),
    new THREE.Vector3(cell.x - 0.45, y, cell.z + 0.45),
    new THREE.Vector3(cell.x - 0.45, y, cell.z - 0.45),
  ];
  group.add(line(corners, color, 0.9));
  if (occupied) {
    group.add(lineSegments([
      new THREE.Vector3(cell.x - 0.22, y + 0.01, cell.z - 0.22),
      new THREE.Vector3(cell.x + 0.22, y + 0.01, cell.z + 0.22),
      new THREE.Vector3(cell.x + 0.22, y + 0.01, cell.z - 0.22),
      new THREE.Vector3(cell.x - 0.22, y + 0.01, cell.z + 0.22),
    ], color, 0.9));
  }
  return group;
}

export function createCar() {
  const group = new THREE.Group();
  group.add(line([
    new THREE.Vector3(-0.22, 0.08, -0.1),
    new THREE.Vector3(-0.16, 0.08, -0.22),
    new THREE.Vector3(0.16, 0.08, -0.22),
    new THREE.Vector3(0.22, 0.08, -0.1),
    new THREE.Vector3(0.22, 0.08, 0.16),
    new THREE.Vector3(-0.22, 0.08, 0.16),
    new THREE.Vector3(-0.22, 0.08, -0.1),
  ], palette.ink));
  group.add(line([
    new THREE.Vector3(-0.14, 0.09, -0.16),
    new THREE.Vector3(-0.1, 0.18, -0.16),
    new THREE.Vector3(0.1, 0.18, -0.16),
    new THREE.Vector3(0.15, 0.09, -0.16),
  ], palette.station));
  for (const wheelX of [-0.14, 0.14]) {
    const circle: THREE.Vector3[] = [];
    for (let index = 0; index <= 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2;
      circle.push(new THREE.Vector3(wheelX + Math.cos(angle) * 0.045, 0.035, 0.1 + Math.sin(angle) * 0.045));
    }
    group.add(line(circle, palette.ink));
  }
  return group;
}
