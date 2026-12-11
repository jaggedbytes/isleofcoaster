import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { GridCell, PieceKind, TrackPiece } from '../types';
import { buildRideRoute } from './rideRoute';
import {
  clearGroup,
  createCar,
  createErasePreview,
  createTrack,
  line,
  lineSegments,
  palette,
} from './trackGeometry';

type CoasterSceneProps = {
  pieces: TrackPiece[];
  tool: PieceKind;
  rotation: number;
  showCar: boolean;
  eraseMode: boolean;
  zoom: number;
  onPlace: (x: number, z: number) => void;
};

const BOARD_LIMIT = 7;
const GRID_SIZE = BOARD_LIMIT * 2;

function cellAtPoint(point: THREE.Vector3): GridCell | null {
  const x = Math.round(point.x);
  const z = Math.round(point.z);
  if (x < -BOARD_LIMIT + 1 || x > BOARD_LIMIT - 1 || z < -BOARD_LIMIT + 1 || z > BOARD_LIMIT - 1) return null;
  return { x, z };
}

export function CoasterScene({ pieces, tool, rotation, showCar, eraseMode, zoom, onPlace }: CoasterSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const piecesGroupRef = useRef<THREE.Group | null>(null);
  const previewGroupRef = useRef<THREE.Group | null>(null);
  const pointerRef = useRef<GridCell | null>(null);
  const rideStateRef = useRef({ distance: 0, direction: 1 });
  const propsRef = useRef({ pieces, tool, rotation, showCar, eraseMode, onPlace });
  propsRef.current = { pieces, tool, rotation, showCar, eraseMode, onPlace };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f0e6);
    const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, 0.1, 100);
    camera.position.set(12, 16, 12);
    camera.lookAt(0, 0, 0);
    camera.zoom = 1.08;
    camera.updateProjectionMatrix();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.domElement.className = 'coaster-canvas';
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('aria-label', 'Isometric coaster building board. Click a tile to place the selected piece.');
    renderer.domElement.setAttribute('aria-keyshortcuts', 'R Backspace');
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 2.5);
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(-7, 12, 5);
    scene.add(ambient, sun);

    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(GRID_SIZE, GRID_SIZE),
      new THREE.MeshStandardMaterial({ color: 0xe7e5d7, roughness: 1 }),
    );
    board.rotation.x = -Math.PI / 2;
    board.position.y = -0.025;
    scene.add(board);

    const gridPoints: THREE.Vector3[] = [];
    for (let index = -BOARD_LIMIT; index <= BOARD_LIMIT; index += 1) {
      gridPoints.push(new THREE.Vector3(index, 0.005, -BOARD_LIMIT), new THREE.Vector3(index, 0.005, BOARD_LIMIT));
      gridPoints.push(new THREE.Vector3(-BOARD_LIMIT, 0.005, index), new THREE.Vector3(BOARD_LIMIT, 0.005, index));
    }
    scene.add(lineSegments(gridPoints, 0xc9c9b8, 0.8));

    const borderPoints = [
      new THREE.Vector3(-BOARD_LIMIT, 0.025, -BOARD_LIMIT),
      new THREE.Vector3(BOARD_LIMIT, 0.025, -BOARD_LIMIT),
      new THREE.Vector3(BOARD_LIMIT, 0.025, BOARD_LIMIT),
      new THREE.Vector3(-BOARD_LIMIT, 0.025, BOARD_LIMIT),
      new THREE.Vector3(-BOARD_LIMIT, 0.025, -BOARD_LIMIT),
    ];
    scene.add(line(borderPoints, 0x9eaa8a));

    const piecesGroup = new THREE.Group();
    const previewGroup = new THREE.Group();
    scene.add(piecesGroup, previewGroup);
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    piecesGroupRef.current = piecesGroup;
    previewGroupRef.current = previewGroup;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersection = new THREE.Vector3();
    const render = () => renderer.render(scene, camera);

    const updatePointer = (event: PointerEvent) => {
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const point = raycaster.ray.intersectPlane(ground, intersection);
      pointerRef.current = point ? cellAtPoint(point) : null;
      renderer.domElement.style.cursor = pointerRef.current ? 'crosshair' : 'default';

      if (previewGroupRef.current) {
        clearGroup(previewGroupRef.current);
        const cell = pointerRef.current;
        if (cell) {
          const occupied = propsRef.current.pieces.some((piece) => piece.x === cell.x && piece.z === cell.z);
          previewGroupRef.current.add(propsRef.current.eraseMode
            ? createErasePreview(cell, occupied)
            : createTrack({ id: -1, kind: propsRef.current.tool, ...cell, rotation: propsRef.current.rotation }, occupied ? palette.blocked : palette.preview, 0.78));
        }
      }
      render();
    };

    const clickBoard = (event: PointerEvent) => {
      renderer.domElement.focus({ preventScroll: true });
      if (event.button !== 0) return;
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const point = raycaster.ray.intersectPlane(ground, intersection);
      const cell = point ? cellAtPoint(point) : null;
      if (cell) propsRef.current.onPlace(cell.x, cell.z);
    };

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (width === 0 || height === 0) return;
      const aspect = width / height;
      const viewHeight = 16;
      camera.left = (-viewHeight * aspect) / 2;
      camera.right = (viewHeight * aspect) / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      render();
    };

    const clearPointer = () => {
      pointerRef.current = null;
      if (previewGroupRef.current) clearGroup(previewGroupRef.current);
      renderer.domElement.style.cursor = 'default';
      render();
    };

    renderer.domElement.addEventListener('pointermove', updatePointer);
    renderer.domElement.addEventListener('pointerleave', clearPointer);
    renderer.domElement.addEventListener('pointerdown', clickBoard);
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    render();

    return () => {
      observer.disconnect();
      renderer.domElement.removeEventListener('pointermove', updatePointer);
      renderer.domElement.removeEventListener('pointerleave', clearPointer);
      renderer.domElement.removeEventListener('pointerdown', clickBoard);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
          else material.dispose();
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      sceneRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      piecesGroupRef.current = null;
      previewGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    const group = piecesGroupRef.current;
    const preview = previewGroupRef.current;
    if (!scene || !renderer || !camera || !group || !preview) return;

    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    clearGroup(group);
    for (const piece of pieces) group.add(createTrack(piece));
    clearGroup(preview);
    const cell = pointerRef.current;
    if (cell) {
      const occupied = pieces.some((piece) => piece.x === cell.x && piece.z === cell.z);
      preview.add(eraseMode
        ? createErasePreview(cell, occupied)
        : createTrack({ id: -1, kind: tool, ...cell, rotation }, occupied ? palette.blocked : palette.preview, 0.78));
    }

    const route = showCar ? buildRideRoute(pieces) : null;
    let animationTimer: number | null = null;
    if (route) {
      const car = createCar();
      group.add(car);
      const routeLength = route.curve.getLength();
      const rideState = rideStateRef.current;
      rideState.distance = route.closed
        ? ((rideState.distance % routeLength) + routeLength) % routeLength
        : Math.min(rideState.distance, routeLength);
      if (route.closed) rideState.direction = 1;

      let previousTime = performance.now();
      const carForward = new THREE.Vector3(0, 0, -1);
      const animate = () => {
        const time = performance.now();
        const delta = Math.min((time - previousTime) / 1000, 0.05);
        previousTime = time;
        const speed = 1.8;

        if (route.closed) {
          rideState.distance = (rideState.distance + speed * delta) % routeLength;
        } else {
          rideState.distance += speed * delta * rideState.direction;
          if (rideState.distance >= routeLength) {
            rideState.distance = routeLength;
            rideState.direction = -1;
          } else if (rideState.distance <= 0) {
            rideState.distance = 0;
            rideState.direction = 1;
          }
        }

        const progress = rideState.distance / routeLength;
        car.position.copy(route.curve.getPointAt(progress));
        const tangent = route.curve.getTangentAt(progress).multiplyScalar(rideState.direction).normalize();
        car.quaternion.setFromUnitVectors(carForward, tangent);
        renderer.render(scene, camera);
      };

      animate();
      animationTimer = window.setInterval(animate, 1000 / 60);
    } else {
      renderer.render(scene, camera);
    }

    return () => {
      if (animationTimer !== null) window.clearInterval(animationTimer);
    };
  }, [pieces, tool, rotation, showCar, eraseMode, zoom]);

  return <div className="scene-mount" ref={mountRef} />;
}
