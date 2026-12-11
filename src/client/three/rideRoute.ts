import * as THREE from 'three';
import type { TrackPiece } from '../types';
import { trackPath } from './trackGeometry';

type RideRoute = { curve: THREE.CatmullRomCurve3; closed: boolean };

export function buildRideRoute(pieces: TrackPiece[]): RideRoute | null {
  const segments = pieces.map((piece, index) => ({
    index,
    points: trackPath(piece.kind === 'turn' ? 'turn' : 'straight', piece.rotation).map(
      (point) => new THREE.Vector3(piece.x + point.x, 0.16, piece.z + point.y),
    ),
  }));
  const stationIndex = pieces.findIndex((piece) => piece.kind === 'station');
  const first = segments[stationIndex >= 0 ? stationIndex : 0];
  if (!first) return null;

  const routePoints = first.points.map((point) => point.clone());
  const start = routePoints[0];
  let endpoint = routePoints[routePoints.length - 1];
  const visited = new Set([first.index]);
  let closed = false;
  const endpointTolerance = 0.001;

  for (let step = 0; step < segments.length; step += 1) {
    if (endpoint.distanceTo(start) < endpointTolerance) {
      routePoints.pop();
      closed = true;
      break;
    }

    const connected = segments.filter((segment) => {
      if (visited.has(segment.index)) return false;
      const firstPoint = segment.points[0];
      const lastPoint = segment.points[segment.points.length - 1];
      return firstPoint.distanceTo(endpoint) < endpointTolerance || lastPoint.distanceTo(endpoint) < endpointTolerance;
    });
    if (connected.length !== 1) break;

    const next = connected[0];
    const forward = next.points[0].distanceTo(endpoint) < endpointTolerance;
    const points = forward ? next.points : [...next.points].reverse();
    routePoints.push(...points.slice(1).map((point) => point.clone()));
    visited.add(next.index);
    endpoint = routePoints[routePoints.length - 1];
  }

  if (routePoints.length < 2) return null;
  return { curve: new THREE.CatmullRomCurve3(routePoints, closed, 'centripetal'), closed };
}
