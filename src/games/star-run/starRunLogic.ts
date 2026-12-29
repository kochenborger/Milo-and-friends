import {
  GridCoord,
  StarRunDir,
  StarRunEntityState,
  StarRunGhost,
  StarRunMapData,
  StarRunStageDef,
  StarRunWorldTheme,
} from './types';

export const STAR_RUN_COLS = 15;
export const STAR_RUN_ROWS = 11;
export const STAR_RUN_WORLDS_COUNT = 20;
export const STAR_RUN_MAPS_PER_WORLD = 6;
export const STAR_RUN_MAX_STARS = STAR_RUN_WORLDS_COUNT * STAR_RUN_MAPS_PER_WORLD; // 120 (1 star per map)
export const INVISIBILITY_DURATION_MS = 10_000;

export const DIR_DELTA: Record<StarRunDir, GridCoord> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export const OPPOSITE_DIR: Record<StarRunDir, StarRunDir> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

export const ALL_DIRS: StarRunDir[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

const GHOST_COLORS = [
  { color: '#60a5fa', eyeColor: '#1e3a8a' }, // sky blue
  { color: '#fb7185', eyeColor: '#881337' }, // coral pink
  { color: '#fbbf24', eyeColor: '#78350f' }, // sunny amber
  { color: '#c084fc', eyeColor: '#4c1d95' }, // lilac
  { color: '#34d399', eyeColor: '#065f46' }, // mint
  { color: '#fb923c', eyeColor: '#7c2d12' }, // tangerine
];

/**
 * 20 themed worlds (15 user-specified + 5 suggested kid-friendly themes for W16–W20):
 * W16: Ice & Snow, W17: Clouds, W18: Candyland, W19: Castle, W20: Treasure Island.
 */
export const STAR_RUN_WORLDS: StarRunWorldTheme[] = [
  { id: 0, worldNumber: 1, themeKey: 'forest', bgTop: '#dcfce7', bgBot: '#bbf7d0', floorTileA: '#ecfdf5', floorTileB: '#d1fae5', wallTop: '#4ade80', wallSide: '#15803d', wallBorder: '#14532d', accent: '#facc15', headerBg: '#dcfce7', headerText: '#14532d', tunnelColor: '#38bdf8' },
  { id: 1, worldNumber: 2, themeKey: 'beach', bgTop: '#e0f2fe', bgBot: '#fef3c7', floorTileA: '#fef9c3', floorTileB: '#fde68a', wallTop: '#38bdf8', wallSide: '#0284c7', wallBorder: '#0c4a6e', accent: '#fb7185', headerBg: '#fef3c7', headerText: '#0c4a6e', tunnelColor: '#0ea5e9' },
  { id: 2, worldNumber: 3, themeKey: 'city', bgTop: '#e2e8f0', bgBot: '#cbd5e1', floorTileA: '#f1f5f9', floorTileB: '#e2e8f0', wallTop: '#64748b', wallSide: '#334155', wallBorder: '#0f172a', accent: '#facc15', headerBg: '#e2e8f0', headerText: '#1e293b', tunnelColor: '#f59e0b' },
  { id: 3, worldNumber: 4, themeKey: 'safari', bgTop: '#fef3c7', bgBot: '#fed7aa', floorTileA: '#fffbeb', floorTileB: '#fef3c7', wallTop: '#d97706', wallSide: '#92400e', wallBorder: '#451a03', accent: '#65a30d', headerBg: '#fed7aa', headerText: '#78350f', tunnelColor: '#84cc16' },
  { id: 4, worldNumber: 5, themeKey: 'undersea', bgTop: '#cffafe', bgBot: '#a5f3fc', floorTileA: '#ecfeff', floorTileB: '#cffafe', wallTop: '#06b6d4', wallSide: '#0e7490', wallBorder: '#164e63', accent: '#fb7185', headerBg: '#cffafe', headerText: '#155e75', tunnelColor: '#f472b6' },
  { id: 5, worldNumber: 6, themeKey: 'space', bgTop: '#1e1b4b', bgBot: '#312e81', floorTileA: '#2e2a6e', floorTileB: '#25215c', wallTop: '#818cf8', wallSide: '#4338ca', wallBorder: '#c7d2fe', accent: '#fde047', headerBg: '#312e81', headerText: '#fef9c3', tunnelColor: '#38bdf8' },
  { id: 6, worldNumber: 7, themeKey: 'kitchen', bgTop: '#fff7ed', bgBot: '#ffedd5', floorTileA: '#ffffff', floorTileB: '#fee2e2', wallTop: '#fb923c', wallSide: '#c2410c', wallBorder: '#7c2d12', accent: '#ef4444', headerBg: '#ffedd5', headerText: '#7c2d12', tunnelColor: '#10b981' },
  { id: 7, worldNumber: 8, themeKey: 'farm', bgTop: '#fef9c3', bgBot: '#dcfce7', floorTileA: '#fefce8', floorTileB: '#ecfccb', wallTop: '#ef4444', wallSide: '#991b1b', wallBorder: '#450a0a', accent: '#facc15', headerBg: '#fee2e2', headerText: '#7f1d1d', tunnelColor: '#eab308' },
  { id: 8, worldNumber: 9, themeKey: 'stars', bgTop: '#1e293b', bgBot: '#334155', floorTileA: '#283548', floorTileB: '#1f2b3c', wallTop: '#fbbf24', wallSide: '#b45309', wallBorder: '#fef08a', accent: '#fef08a', headerBg: '#1e293b', headerText: '#fef08a', tunnelColor: '#a855f7' },
  { id: 9, worldNumber: 10, themeKey: 'rainbow', bgTop: '#fce7f3', bgBot: '#e0f2fe', floorTileA: '#fdf4ff', floorTileB: '#f0f9ff', wallTop: '#f472b6', wallSide: '#a855f7', wallBorder: '#6b21a8', accent: '#38bdf8', headerBg: '#fae8ff', headerText: '#6b21a8', tunnelColor: '#22c55e' },
  { id: 10, worldNumber: 11, themeKey: 'train', bgTop: '#e0e7ff', bgBot: '#e5e7eb', floorTileA: '#f5f5f4', floorTileB: '#e7e5e4', wallTop: '#475569', wallSide: '#1e293b', wallBorder: '#0f172a', accent: '#f59e0b', headerBg: '#e2e8f0', headerText: '#1e293b', tunnelColor: '#ef4444' },
  { id: 11, worldNumber: 12, themeKey: 'chocolate', bgTop: '#fef3c7', bgBot: '#fde68a', floorTileA: '#fef8ec', floorTileB: '#f6e7cb', wallTop: '#92400e', wallSide: '#5c2808', wallBorder: '#3b1704', accent: '#f472b6', headerBg: '#fde68a', headerText: '#451a03', tunnelColor: '#f472b6' },
  { id: 12, worldNumber: 13, themeKey: 'flowers', bgTop: '#fce7f3', bgBot: '#dcfce7', floorTileA: '#fdf2f8', floorTileB: '#fce7f3', wallTop: '#ec4899', wallSide: '#9d174d', wallBorder: '#500724', accent: '#facc15', headerBg: '#fce7f3', headerText: '#831843', tunnelColor: '#4ade80' },
  { id: 13, worldNumber: 14, themeKey: 'volcano', bgTop: '#ffedd5', bgBot: '#fecaca', floorTileA: '#44403c', floorTileB: '#57534e', wallTop: '#ea580c', wallSide: '#9a3412', wallBorder: '#fde047', accent: '#facc15', headerBg: '#fed7aa', headerText: '#7c2d12', tunnelColor: '#fbbf24' },
  { id: 14, worldNumber: 15, themeKey: 'rocks', bgTop: '#e7e5e4', bgBot: '#d6d3d1', floorTileA: '#f5f5f4', floorTileB: '#e7e5e4', wallTop: '#78716c', wallSide: '#44403c', wallBorder: '#1c1917', accent: '#22c55e', headerBg: '#d6d3d1', headerText: '#292524', tunnelColor: '#38bdf8' },
  { id: 15, worldNumber: 16, themeKey: 'ice', bgTop: '#e0f2fe', bgBot: '#dbeafe', floorTileA: '#f0f9ff', floorTileB: '#e0f2fe', wallTop: '#7dd3fc', wallSide: '#0284c7', wallBorder: '#075985', accent: '#a855f7', headerBg: '#dbeafe', headerText: '#0c4a6e', tunnelColor: '#06b6d4' },
  { id: 16, worldNumber: 17, themeKey: 'clouds', bgTop: '#dbeafe', bgBot: '#f5f3ff', floorTileA: '#f8fafc', floorTileB: '#e0f2fe', wallTop: '#93c5fd', wallSide: '#3b82f6', wallBorder: '#1d4ed8', accent: '#fde047', headerBg: '#e0f2fe', headerText: '#1e3a8a', tunnelColor: '#a78bfa' },
  { id: 17, worldNumber: 18, themeKey: 'candyland', bgTop: '#ffe4e6', bgBot: '#fae8ff', floorTileA: '#fff1f2', floorTileB: '#fce7f3', wallTop: '#f43f5e', wallSide: '#be123c', wallBorder: '#881337', accent: '#2dd4bf', headerBg: '#ffe4e6', headerText: '#881337', tunnelColor: '#2dd4bf' },
  { id: 18, worldNumber: 19, themeKey: 'castle', bgTop: '#ede9fe', bgBot: '#ddd6fe', floorTileA: '#f5f3ff', floorTileB: '#ede9fe', wallTop: '#7c3aed', wallSide: '#4c1d95', wallBorder: '#2e1065', accent: '#fbbf24', headerBg: '#ede9fe', headerText: '#4c1d95', tunnelColor: '#fbbf24' },
  { id: 19, worldNumber: 20, themeKey: 'treasure', bgTop: '#fef3c7', bgBot: '#a7f3d0', floorTileA: '#fefce8', floorTileB: '#fde68a', wallTop: '#eab308', wallSide: '#a16207', wallBorder: '#422006', accent: '#10b981', headerBg: '#fef08a', headerText: '#713f12', tunnelColor: '#10b981' },
];

/**
 * Generates exact speeds matching the progression rules:
 * - Worlds 1–5: gentle, approachable speeds for kids.
 * - World 6 (Space): noticeable speed increase for both ghosts and koala.
 * - World 7 (Kitchen): another speed increase for both ghosts and koala.
 * - Worlds 8–20: gentle capped progression so gameplay stays exciting and fair.
 */
export function getWorldSpeeds(worldIndex: number): {
  koalaSpeed: number;
  ghostSpeed: number;
} {
  if (worldIndex <= 4) {
    // W1..W5: fast, lively arcade pace right from World 1 (koala 6.5 -> 6.9, ghosts 4.1 -> 4.58)
    return {
      koalaSpeed: +(6.5 + worldIndex * 0.1).toFixed(2),
      ghostSpeed: +(4.1 + worldIndex * 0.12).toFixed(2),
    };
  }
  if (worldIndex === 5) {
    // W6 Space: clear bump!
    return { koalaSpeed: 7.5, ghostSpeed: 5.2 };
  }
  if (worldIndex === 6) {
    // W7 Kitchen: another clear bump!
    return { koalaSpeed: 8.1, ghostSpeed: 5.75 };
  }
  // W8..W20: gradual capped ramp
  const extra = worldIndex - 6;
  return {
    koalaSpeed: +Math.min(9.0, 8.1 + extra * 0.065).toFixed(2),
    ghostSpeed: +Math.min(6.7, 5.75 + extra * 0.065).toFixed(2),
  };
}

/**
 * Exact 120 stages: 20 worlds × 6 maps per world.
 */
export const STAR_RUN_STAGES: StarRunStageDef[] = Array.from(
  { length: STAR_RUN_MAX_STARS },
  (_, idx) => {
    const id = idx + 1;
    const world = Math.floor(idx / STAR_RUN_MAPS_PER_WORLD); // 0..19
    const mapInWorld = (idx % STAR_RUN_MAPS_PER_WORLD) + 1; // 1..6
    const ghostCount = world < 5 ? world + 1 : 6;
    const hasTunnels = world >= 5; // W6+
    const powerCount = world >= 7 ? world - 6 : 0; // W8=1 .. W20=13
    const bombCount = world >= 7 ? world - 6 : 0; // W8=1 .. W20=13
    const { koalaSpeed, ghostSpeed } = getWorldSpeeds(world);

    return {
      id,
      world,
      mapInWorld,
      cols: STAR_RUN_COLS,
      rows: STAR_RUN_ROWS,
      ghostCount,
      hasTunnels,
      koalaSpeed,
      ghostSpeed,
      powerCount,
      bombCount,
      templateIndex: (mapInWorld - 1 + world) % 6,
    };
  }
);

/**
 * 6 distinct, symmetric, loop-rich 15×11 maze templates.
 * Row 5 always connects cleanly to both left & right edges so W6+ tunnels
 * (`hasTunnels: true`) flow seamlessly across the screen!
 * Legend: '#' = wall, '.' = open floor.
 */
const MAZE_TEMPLATES: string[][] = [
  // Template 0: Classic Garden Loops
  [
    '###############',
    '#.............#',
    '#.###.###.###.#',
    '#.#.........#.#',
    '#...#.#.#.#...#',
    '#.#...#.#...#.#',
    '#...#.#.#.#...#',
    '#.#.........#.#',
    '#.###.###.###.#',
    '#.............#',
    '###############',
  ],
  // Template 1: Sunny Crossroads
  [
    '###############',
    '#......#......#',
    '#.##.#.#.#.##.#',
    '#.............#',
    '#.##.#...#.##.#',
    '#....#...#....#',
    '#.##.#...#.##.#',
    '#.............#',
    '#.##.#.#.#.##.#',
    '#......#......#',
    '###############',
  ],
  // Template 2: Diamond Plaza
  [
    '###############',
    '#.............#',
    '#.#.#######.#.#',
    '#.#.........#.#',
    '#.#.#.###.#.#.#',
    '#...#.....#...#',
    '#.#.#.###.#.#.#',
    '#.#.........#.#',
    '#.#.#######.#.#',
    '#.............#',
    '###############',
  ],
  // Template 3: Twin Courtyard
  [
    '###############',
    '#.............#',
    '#.###.#.#.###.#',
    '#.....#.#.....#',
    '#.#.#####.#.#.#',
    '#.#.......#.#.#',
    '#.#.#####.#.#.#',
    '#.....#.#.....#',
    '#.###.#.#.###.#',
    '#.............#',
    '###############',
  ],
  // Template 4: Ribbon Lanes
  [
    '###############',
    '#.............#',
    '#.#.##.#.##.#.#',
    '#.#....#....#.#',
    '#.#.##...##.#.#',
    '#.............#',
    '#.#.##...##.#.#',
    '#.#....#....#.#',
    '#.#.##.#.##.#.#',
    '#.............#',
    '###############',
  ],
  // Template 5: Star Arena
  [
    '###############',
    '#.............#',
    '#.##.##.##.##.#',
    '#.............#',
    '#.#.##...##.#.#',
    '#.#.........#.#',
    '#.#.##...##.#.#',
    '#.............#',
    '#.##.##.##.##.#',
    '#.............#',
    '###############',
  ],
];

const TUNNEL_ROW = 5;

function makeDeterministicRng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function manhattan(a: GridCoord, b: GridCoord): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function coordKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function isWallAt(
  map: Pick<StarRunMapData, 'walls' | 'cols' | 'rows' | 'tunnelRows'>,
  x: number,
  y: number
): boolean {
  if (y < 0 || y >= map.rows) return true;
  if (x < 0 || x >= map.cols) {
    return !map.tunnelRows.includes(y);
  }
  return map.walls[y][x];
}

/**
 * BFS reachable floor tiles from a starting tile, accounting for W6+ tunnels.
 */
export function getReachableTiles(
  map: Pick<StarRunMapData, 'walls' | 'cols' | 'rows' | 'tunnelRows'>,
  start: GridCoord
): GridCoord[] {
  if (isWallAt(map, start.x, start.y)) return [];
  const visited = new Set<string>([coordKey(start.x, start.y)]);
  const queue: GridCoord[] = [{ x: start.x, y: start.y }];
  const result: GridCoord[] = [];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    result.push(cur);

    for (const dir of ALL_DIRS) {
      const d = DIR_DELTA[dir];
      let nx = cur.x + d.x;
      const ny = cur.y + d.y;
      if (ny < 0 || ny >= map.rows) continue;
      if (nx < 0 || nx >= map.cols) {
        if (!map.tunnelRows.includes(ny)) continue;
        nx = nx < 0 ? map.cols - 1 : 0;
      }
      if (map.walls[ny][nx]) continue;
      const k = coordKey(nx, ny);
      if (visited.has(k)) continue;
      visited.add(k);
      queue.push({ x: nx, y: ny });
    }
  }

  return result;
}

function countOpenNeighbors(
  map: Pick<StarRunMapData, 'walls' | 'cols' | 'rows' | 'tunnelRows'>,
  x: number,
  y: number
): number {
  let count = 0;
  for (const dir of ALL_DIRS) {
    const d = DIR_DELTA[dir];
    if (!isWallAt(map, x + d.x, y + d.y)) count += 1;
  }
  return count;
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a deterministic, guaranteed-connected Star Run map for any of the 120 stages.
 * Guarantees:
 *  - Exact ghostCount, powerCount, bombCount.
 *  - Open horizontal wrap-around tunnel on row 5 strictly when stage.hasTunnels (W6–W20).
 *  - Every star and every power-up is BFS-reachable from Koko's spawn.
 *  - All ghosts and bombs start at safe distance from Koko's spawn.
 */
export function createStarRunMap(
  stage: StarRunStageDef,
  rng: () => number = makeDeterministicRng(stage.id * 97 + stage.world * 13 + 7)
): StarRunMapData {
  const raw = MAZE_TEMPLATES[stage.templateIndex % MAZE_TEMPLATES.length];
  const walls: boolean[][] = raw.map((row) =>
    row.split('').map((ch) => ch === '#')
  );
  const tunnelRows: number[] = stage.hasTunnels ? [TUNNEL_ROW] : [];

  if (stage.hasTunnels) {
    // Carve clean horizontal wrap-around tunnel portals at left & right edges
    walls[TUNNEL_ROW][0] = false;
    walls[TUNNEL_ROW][1] = false;
    walls[TUNNEL_ROW][stage.cols - 2] = false;
    walls[TUNNEL_ROW][stage.cols - 1] = false;
  }

  const baseMap = {
    walls,
    cols: stage.cols,
    rows: stage.rows,
    tunnelRows,
  };

  // Koko spawns near the bottom-center open corridor
  const koalaCandidates: GridCoord[] = [
    { x: 7, y: 9 },
    { x: 7, y: 7 },
    { x: 7, y: 8 },
    { x: 6, y: 9 },
    { x: 1, y: 9 },
  ];
  const koalaSpawn =
    koalaCandidates.find((c) => !isWallAt(baseMap, c.x, c.y)) || { x: 1, y: 1 };

  const reachable = getReachableTiles(baseMap, koalaSpawn);
  const reserved = new Set<string>([coordKey(koalaSpawn.x, koalaSpawn.y)]);

  // Keep tunnel portal edge tiles clean of bombs for smooth wrapping
  if (stage.hasTunnels) {
    reserved.add(coordKey(0, TUNNEL_ROW));
    reserved.add(coordKey(stage.cols - 1, TUNNEL_ROW));
  }

  // Pick ghost spawns far from Koko (top half first, then fallback by distance)
  const ghostPool = reachable
    .filter((c) => !reserved.has(coordKey(c.x, c.y)) && manhattan(c, koalaSpawn) >= 5)
    .sort((a, b) => a.y - b.y || manhattan(b, koalaSpawn) - manhattan(a, koalaSpawn));
  const fallbackGhostPool = reachable
    .filter((c) => !reserved.has(coordKey(c.x, c.y)) && manhattan(c, koalaSpawn) >= 3)
    .sort((a, b) => manhattan(b, koalaSpawn) - manhattan(a, koalaSpawn));

  const ghostSpawns: GridCoord[] = [];
  const usedGhostKeys = new Set<string>();
  const pickFrom = ghostPool.length >= stage.ghostCount ? ghostPool : fallbackGhostPool;
  const spreadStep = Math.max(1, Math.floor(pickFrom.length / Math.max(1, stage.ghostCount)));
  for (let i = 0; i < pickFrom.length && ghostSpawns.length < stage.ghostCount; i += spreadStep) {
    const c = pickFrom[i];
    const k = coordKey(c.x, c.y);
    if (!usedGhostKeys.has(k)) {
      ghostSpawns.push({ ...c });
      usedGhostKeys.add(k);
    }
  }
  for (const c of fallbackGhostPool) {
    if (ghostSpawns.length >= stage.ghostCount) break;
    const k = coordKey(c.x, c.y);
    if (!usedGhostKeys.has(k)) {
      ghostSpawns.push({ ...c });
      usedGhostKeys.add(k);
    }
  }

  // Place invisibility power-ups (W8+: 1..13) on reachable tiles away from spawn
  const powers: GridCoord[] = [];
  const powerSet = new Set<string>();
  const powerCandidates = shuffleInPlace(
    reachable.filter(
      (c) =>
        !reserved.has(coordKey(c.x, c.y)) &&
        !usedGhostKeys.has(coordKey(c.x, c.y)) &&
        manhattan(c, koalaSpawn) >= 2
    ),
    rng
  );
  for (const c of powerCandidates) {
    if (powers.length >= stage.powerCount) break;
    const k = coordKey(c.x, c.y);
    powers.push({ ...c });
    powerSet.add(k);
  }

  // Place bombs (W8+: 1..13) preferring open intersections/loops (degree >= 2)
  // and keeping safe distance >= 3 from Koko spawn so players never lose instantly.
  const bombs: GridCoord[] = [];
  const bombSet = new Set<string>();
  const bombPreferred = shuffleInPlace(
    reachable.filter((c) => {
      const k = coordKey(c.x, c.y);
      return (
        !reserved.has(k) &&
        !powerSet.has(k) &&
        !usedGhostKeys.has(k) &&
        manhattan(c, koalaSpawn) >= 3 &&
        countOpenNeighbors(baseMap, c.x, c.y) >= 2
      );
    }),
    rng
  );
  const bombFallback = shuffleInPlace(
    reachable.filter((c) => {
      const k = coordKey(c.x, c.y);
      return (
        !reserved.has(k) &&
        !powerSet.has(k) &&
        !usedGhostKeys.has(k) &&
        manhattan(c, koalaSpawn) >= 2
      );
    }),
    rng
  );
  for (const c of [...bombPreferred, ...bombFallback]) {
    if (bombs.length >= stage.bombCount) break;
    const k = coordKey(c.x, c.y);
    if (bombSet.has(k)) continue;
    bombs.push({ ...c });
    bombSet.add(k);
  }

  // Stars fill every remaining reachable floor tile (excluding spawn, tunnel mouth, power-ups, bombs)
  const stars: GridCoord[] = reachable.filter((c) => {
    const k = coordKey(c.x, c.y);
    return !reserved.has(k) && !powerSet.has(k) && !bombSet.has(k);
  });

  return {
    stage,
    cols: stage.cols,
    rows: stage.rows,
    walls,
    tunnelRows,
    koalaSpawn,
    stars,
    powers,
    bombs,
    ghostSpawns,
  };
}

export function createInitialGhosts(map: StarRunMapData): StarRunGhost[] {
  return map.ghostSpawns.map((pos, idx) => {
    const palette = GHOST_COLORS[idx % GHOST_COLORS.length];
    const openDirs = ALL_DIRS.filter(
      (dir) => !isWallAt(map, pos.x + DIR_DELTA[dir].x, pos.y + DIR_DELTA[dir].y)
    );
    return {
      id: idx,
      x: pos.x,
      y: pos.y,
      dir: openDirs[idx % Math.max(1, openDirs.length)] || 'LEFT',
      color: palette.color,
      eyeColor: palette.eyeColor,
      lastDecisionKey: '',
    };
  });
}

export function wrapCoordX(
  x: number,
  y: number,
  cols: number,
  tunnelRows: number[]
): number {
  const row = Math.round(y);
  if (!tunnelRows.includes(row)) {
    return Math.max(0, Math.min(cols - 1, x));
  }
  if (x < -0.5) return cols - 0.5;
  if (x > cols - 0.5) return -0.5;
  return x;
}

export function canEnterTileFrom(
  map: Pick<StarRunMapData, 'walls' | 'cols' | 'rows' | 'tunnelRows'>,
  col: number,
  row: number,
  dir: StarRunDir
): boolean {
  const d = DIR_DELTA[dir];
  return !isWallAt(map, col + d.x, row + d.y);
}

/**
 * Advances Koko continuously at `speed` tiles/sec with forgiving corner turning.
 * Stops cleanly at walls when unable to proceed or turn.
 */
export function stepKoala(
  map: StarRunMapData,
  state: StarRunEntityState,
  dtSeconds: number
): StarRunEntityState {
  const dt = Math.min(0.05, Math.max(0, dtSeconds));
  const stepDist = map.stage.koalaSpeed * dt;

  let { x, y, dir, queuedDir, runPhase } = state;
  let cellX = Math.max(0, Math.min(map.cols - 1, Math.round(x)));
  let cellY = Math.max(0, Math.min(map.rows - 1, Math.round(y)));

  // Immediate 180-degree reversal is always crisp and allowed
  if (queuedDir === OPPOSITE_DIR[dir] && canEnterTileFrom(map, cellX, cellY, queuedDir)) {
    dir = queuedDir;
  } else if (queuedDir !== dir) {
    // Allow turning when close to tile center so swipes/taps feel super responsive
    const distToCenter = Math.hypot(x - cellX, y - cellY);
    if (distToCenter <= Math.max(0.24, stepDist + 0.08)) {
      if (canEnterTileFrom(map, cellX, cellY, queuedDir)) {
        // Snap onto perpendicular lane axis for clean cornering
        if (queuedDir === 'LEFT' || queuedDir === 'RIGHT') {
          y = cellY;
        } else {
          x = cellX;
        }
        dir = queuedDir;
      }
    }
  }

  cellX = Math.max(0, Math.min(map.cols - 1, Math.round(x)));
  cellY = Math.max(0, Math.min(map.rows - 1, Math.round(y)));

  const d = DIR_DELTA[dir];
  const canMoveForward = !isWallAt(map, cellX + d.x, cellY + d.y);

  let nextX = x + d.x * stepDist;
  let nextY = y + d.y * stepDist;
  let moving = true;

  if (!canMoveForward) {
    // Clamp neatly at the center of the tile before the wall and stop
    if (dir === 'LEFT' && nextX <= cellX) {
      nextX = cellX;
      moving = false;
    } else if (dir === 'RIGHT' && nextX >= cellX) {
      nextX = cellX;
      moving = false;
    } else if (dir === 'UP' && nextY <= cellY) {
      nextY = cellY;
      moving = false;
    } else if (dir === 'DOWN' && nextY >= cellY) {
      nextY = cellY;
      moving = false;
    }
  }

  // Keep perpendicular axis locked tightly inside corridor
  if (dir === 'LEFT' || dir === 'RIGHT') {
    nextY = cellY;
  } else {
    nextX = cellX;
  }

  // Horizontal tunnel wrap on W6+
  nextX = wrapCoordX(nextX, nextY, map.cols, map.tunnelRows);

  if (moving) {
    runPhase = (runPhase + dt * (2.6 + map.stage.koalaSpeed * 0.25)) % 1;
  }

  return {
    x: nextX,
    y: nextY,
    dir,
    queuedDir,
    moving,
    runPhase,
  };
}

/**
 * Chooses the next valid movement direction for a ghost.
 * Never returns a wall direction; avoids reversing 180° unless dead-ended.
 */
export function chooseGhostDirection(
  map: StarRunMapData,
  ghost: StarRunGhost,
  cellX: number,
  cellY: number,
  target: GridCoord,
  rng: () => number
): StarRunDir {
  const openDirs = ALL_DIRS.filter((dir) => canEnterTileFrom(map, cellX, cellY, dir));
  if (openDirs.length === 0) return ghost.dir;
  if (openDirs.length === 1) return openDirs[0];

  const nonReverse = openDirs.filter((dir) => dir !== OPPOSITE_DIR[ghost.dir]);
  const pool = nonReverse.length > 0 ? nonReverse : openDirs;

  // Light chase probability scales gently by world (fun & welcoming for kids)
  const chaseChance = Math.min(0.55, 0.16 + map.stage.world * 0.025);
  if (rng() < chaseChance) {
    let bestDir = pool[0];
    let bestDist = Infinity;
    for (const dir of pool) {
      const d = DIR_DELTA[dir];
      const nx = cellX + d.x;
      const ny = cellY + d.y;
      const dist = Math.hypot(nx - target.x, ny - target.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestDir = dir;
      }
    }
    return bestDir;
  }

  return pool[Math.floor(rng() * pool.length)];
}

/**
 * Moves a ghost continuously, choosing new open corridors at walls/intersections.
 */
export function stepGhost(
  map: StarRunMapData,
  ghost: StarRunGhost,
  target: GridCoord,
  dtSeconds: number,
  rng: () => number
): StarRunGhost {
  const dt = Math.min(0.05, Math.max(0, dtSeconds));
  const stepDist = map.stage.ghostSpeed * dt;

  let { x, y, dir, lastDecisionKey } = ghost;
  const clampedX = Math.max(0, Math.min(map.cols - 1, Math.round(x)));
  const clampedY = Math.max(0, Math.min(map.rows - 1, Math.round(y)));
  const insideGrid = x >= -0.05 && x <= map.cols - 0.95;
  const decisionKey = `${clampedX},${clampedY}`;
  const distToCenter = Math.hypot(x - clampedX, y - clampedY);

  // Choose direction at intersections or when hitting a wall
  if (insideGrid && distToCenter <= Math.max(0.18, stepDist + 0.04)) {
    const blockedAhead = !canEnterTileFrom(map, clampedX, clampedY, dir);
    const openDirs = ALL_DIRS.filter((d) => canEnterTileFrom(map, clampedX, clampedY, d));
    const isIntersection = openDirs.length >= 3;
    if (blockedAhead || (isIntersection && lastDecisionKey !== decisionKey)) {
      dir = chooseGhostDirection(map, ghost, clampedX, clampedY, target, rng);
      lastDecisionKey = decisionKey;
      if (dir === 'LEFT' || dir === 'RIGHT') y = clampedY;
      else x = clampedX;
    }
  } else if (distToCenter > 0.35) {
    lastDecisionKey = '';
  }

  const d = DIR_DELTA[dir];
  let nextX = x + d.x * stepDist;
  let nextY = y + d.y * stepDist;

  // Guard against overshooting into a wall if dt spikes
  if (insideGrid && !canEnterTileFrom(map, clampedX, clampedY, dir)) {
    if (
      (dir === 'LEFT' && nextX <= clampedX) ||
      (dir === 'RIGHT' && nextX >= clampedX)
    ) {
      nextX = clampedX;
      dir = chooseGhostDirection(map, { ...ghost, dir }, clampedX, clampedY, target, rng);
      lastDecisionKey = decisionKey;
    } else if (
      (dir === 'UP' && nextY <= clampedY) ||
      (dir === 'DOWN' && nextY >= clampedY)
    ) {
      nextY = clampedY;
      dir = chooseGhostDirection(map, { ...ghost, dir }, clampedX, clampedY, target, rng);
      lastDecisionKey = decisionKey;
    }
  }

  if (dir === 'LEFT' || dir === 'RIGHT') nextY = clampedY;
  else nextX = clampedX;

  nextX = wrapCoordX(nextX, nextY, map.cols, map.tunnelRows);

  return {
    ...ghost,
    x: nextX,
    y: nextY,
    dir,
    lastDecisionKey,
  };
}

/**
 * Checks whether Koko collides with a ghost or bomb at their current positions.
 * While invisible (`invisibleMs > 0`), Koko passes safely through both!
 */
export function evaluateHazardHit(
  koalaPos: GridCoord,
  ghosts: ReadonlyArray<GridCoord>,
  bombs: ReadonlyArray<GridCoord>,
  invisibleMs: number
): 'GHOST' | 'BOMB' | null {
  if (invisibleMs > 0) return null;
  for (const g of ghosts) {
    if (Math.hypot(koalaPos.x - g.x, koalaPos.y - g.y) < 0.56) {
      return 'GHOST';
    }
  }
  for (const b of bombs) {
    if (Math.hypot(koalaPos.x - b.x, koalaPos.y - b.y) < 0.52) {
      return 'BOMB';
    }
  }
  return null;
}
