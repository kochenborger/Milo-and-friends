export type StarRunDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface GridCoord {
  x: number;
  y: number;
}

export interface StarRunWorldTheme {
  id: number;
  /** 1-based world number (1..20) */
  worldNumber: number;
  /** Theme key for i18n & decorative SVG motifs */
  themeKey:
    | 'forest'
    | 'beach'
    | 'city'
    | 'safari'
    | 'undersea'
    | 'space'
    | 'kitchen'
    | 'farm'
    | 'stars'
    | 'rainbow'
    | 'train'
    | 'chocolate'
    | 'flowers'
    | 'volcano'
    | 'rocks'
    | 'ice'
    | 'clouds'
    | 'candyland'
    | 'castle'
    | 'treasure';
  bgTop: string;
  bgBot: string;
  floorTileA: string;
  floorTileB: string;
  wallTop: string;
  wallSide: string;
  wallBorder: string;
  accent: string;
  headerBg: string;
  headerText: string;
  tunnelColor: string;
}

export interface StarRunStageDef {
  id: number;
  /** 0-based world index (0..19) */
  world: number;
  /** 1-based map index within the world (1..6) */
  mapInWorld: number;
  cols: number;
  rows: number;
  ghostCount: number;
  hasTunnels: boolean;
  /** Koala speed in tiles/sec */
  koalaSpeed: number;
  /** Ghost speed in tiles/sec */
  ghostSpeed: number;
  /** Invisibility power-ups placed on the map (0 for W1-W7, +1 per world starting W8) */
  powerCount: number;
  /** Bombs placed on the map (0 for W1-W7, +1 per world starting W8) */
  bombCount: number;
  /** Layout template index (0..5) */
  templateIndex: number;
}

export interface StarRunGhost {
  id: number;
  x: number;
  y: number;
  dir: StarRunDir;
  color: string;
  eyeColor: string;
  lastDecisionKey: string;
}

export interface StarRunMapData {
  stage: StarRunStageDef;
  cols: number;
  rows: number;
  /** true = wall, false = walkable floor */
  walls: boolean[][];
  /** Row indices with open left/right wrap-around tunnels */
  tunnelRows: number[];
  koalaSpawn: GridCoord;
  stars: GridCoord[];
  powers: GridCoord[];
  bombs: GridCoord[];
  ghostSpawns: GridCoord[];
}

export interface StarRunEntityState {
  x: number;
  y: number;
  dir: StarRunDir;
  queuedDir: StarRunDir;
  moving: boolean;
  runPhase: number;
}

export type StarRunEndReason = 'WIN' | 'GHOST' | 'BOMB' | null;
