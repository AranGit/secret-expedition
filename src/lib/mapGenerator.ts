import * as ROT from "rot-js";
import {
  HAZARD_COUNT_MAX,
  HAZARD_COUNT_MIN,
  MAP_SIZE,
  SUPPLY_COUNT_MAX,
  SUPPLY_COUNT_MIN,
} from "./constants";
import type { Entity, Position, TileType } from "./types";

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
    Array.from({ length: MAP_SIZE }, () => "wall" as TileType),
  );

  // Generate maze using rot.js
  const maze = new ROT.Map.DividedMaze(MAP_SIZE, MAP_SIZE);
  const floorTiles: Position[] = [];

  maze.create((x: number, y: number, value: number) => {
    if (value === 0) {
      map[y][x] = "floor";
      floorTiles.push({ x, y });
    }
  });

  // Player starts at the first available floor tile near top-left
  const playerPos = findNearestFloor(floorTiles, { x: 1, y: 1 });

  // Exit tile: find a floor tile far from the player start
  const exitTile = findFarthestFloor(floorTiles, playerPos);
  map[exitTile.y][exitTile.x] = "exit";

  // Remove player and exit positions from available tiles
  const availableTiles = floorTiles.filter(
    (t) =>
      !(t.x === playerPos.x && t.y === playerPos.y) &&
      !(t.x === exitTile.x && t.y === exitTile.y),
  );

  // Shuffle available tiles
  shuffleArray(availableTiles);

  // Place 1 Terminal (Radar Activator)
  // Criteria: Not too far from start, not too close to exit
  const entities: Entity[] = [];

  let terminalIndex = availableTiles.findIndex(
    (t) =>
      distance(t, playerPos) <= Math.floor(MAP_SIZE * 0.75) &&
      distance(t, exitTile) >= Math.floor(MAP_SIZE * 0.5),
  );

  if (terminalIndex === -1) {
    // Fallback: Any tile closer to player than the exit
    terminalIndex = availableTiles.findIndex(
      (t) => distance(t, playerPos) < distance(t, exitTile),
    );
  }
  if (terminalIndex === -1) {
    terminalIndex = 0; // Ultimate fallback
  }

  const terminalTile = availableTiles.splice(terminalIndex, 1)[0];

  if (terminalTile) {
    entities.push({
      id: `terminal-1`,
      type: "terminal",
      x: terminalTile.x,
      y: terminalTile.y,
    });
  }

  // Place hazards
  const hazardCount = randomIntRange(HAZARD_COUNT_MIN, HAZARD_COUNT_MAX);
  let hazardsPlaced = 0;

  // Iterate backwards so we can safely splice matched tiles
  for (let i = availableTiles.length - 1; i >= 0 && hazardsPlaced < hazardCount; i--) {
    const tile = availableTiles[i];
    
    // Ensure hazard doesn't spawn exactly at the player's toes!
    if (distance(tile, playerPos) >= 3) {
      entities.push({
        id: `hazard-${hazardsPlaced}`,
        type: "hazard",
        x: tile.x,
        y: tile.y,
      });
      availableTiles.splice(i, 1);
      hazardsPlaced++;
    }
  }

  // Place supplies (from the remaining available tiles)
  const supplyCount = randomIntRange(SUPPLY_COUNT_MIN, SUPPLY_COUNT_MAX);

  for (let i = 0; i < Math.min(supplyCount, availableTiles.length); i++) {
    const tile = availableTiles[i];
    entities.push({
      id: `supply-${i}`,
      type: "supply",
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
