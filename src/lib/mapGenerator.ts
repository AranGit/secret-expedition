import * as ROT from 'rot-js';
import type { TileType, Entity, Position } from './types';
import {
  MAP_SIZE,
  HAZARD_COUNT_MIN,
  HAZARD_COUNT_MAX,
  SUPPLY_COUNT_MIN,
  SUPPLY_COUNT_MAX,
} from './constants';

interface MapData {
  map: TileType[][];
  entities: Entity[];
  exitTile: Position;
  playerPos: Position;
}

/**
 * Generate a maze using rot.js DividedMaze and populate it with
 * hazards, supplies, and an exit tile.
 */
export function generateMap(): MapData {
  // Initialize empty map
  const map: TileType[][] = Array.from({ length: MAP_SIZE }, () =>
    Array.from({ length: MAP_SIZE }, () => 'wall' as TileType)
  );

  // Generate maze using rot.js
  const maze = new ROT.Map.DividedMaze(MAP_SIZE, MAP_SIZE);
  const floorTiles: Position[] = [];

  maze.create((x: number, y: number, value: number) => {
    if (value === 0) {
      map[y][x] = 'floor';
      floorTiles.push({ x, y });
    }
  });

  // Player starts at the first available floor tile near top-left
  const playerPos = findNearestFloor(floorTiles, { x: 1, y: 1 });

  // Exit tile: find a floor tile far from the player start
  const exitTile = findFarthestFloor(floorTiles, playerPos);
  map[exitTile.y][exitTile.x] = 'exit';

  // Remove player and exit positions from available tiles
  const availableTiles = floorTiles.filter(
    (t) =>
      !(t.x === playerPos.x && t.y === playerPos.y) &&
      !(t.x === exitTile.x && t.y === exitTile.y)
  );

  // Shuffle available tiles
  shuffleArray(availableTiles);

  // Place hazards
  const hazardCount = randomIntRange(HAZARD_COUNT_MIN, HAZARD_COUNT_MAX);
  const entities: Entity[] = [];

  for (let i = 0; i < Math.min(hazardCount, availableTiles.length); i++) {
    const tile = availableTiles[i];
    entities.push({
      id: `hazard-${i}`,
      type: 'hazard',
      x: tile.x,
      y: tile.y,
    });
  }

  // Place supplies (from remaining tiles)
  const supplyCount = randomIntRange(SUPPLY_COUNT_MIN, SUPPLY_COUNT_MAX);
  const supplyStart = hazardCount;

  for (
    let i = 0;
    i < Math.min(supplyCount, availableTiles.length - supplyStart);
    i++
  ) {
    const tile = availableTiles[supplyStart + i];
    entities.push({
      id: `supply-${i}`,
      type: 'supply',
      x: tile.x,
      y: tile.y,
    });
  }

  return { map, entities, exitTile, playerPos };
}

// ─── Helpers ─────────────────────────────────────────────────

function distance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function findNearestFloor(tiles: Position[], target: Position): Position {
  let best = tiles[0];
  let bestDist = Infinity;
  for (const t of tiles) {
    const d = distance(t, target);
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}

function findFarthestFloor(tiles: Position[], from: Position): Position {
  let best = tiles[0];
  let bestDist = 0;
  for (const t of tiles) {
    const d = distance(t, from);
    if (d > bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}

function shuffleArray<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function randomIntRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
