export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type WorldId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type BlockVariant = 'star' | 'heart' | 'sun' | 'flower';

export interface Pos {
  x: number;
  y: number;
}

export interface BoxEntity {
  id: number;
  x: number;
  y: number;
  variant: BlockVariant;
}

export interface WorldTheme {
  id: WorldId;
  name: string;
  subtitle: string;
  frameOuter: string;
  frameShadow: string;
  frameInner: string;
  floorLight: string;
  floorDark: string;
  floorGridLine: string;
  accent: string;
  accentDark: string;
  cardBg: string;
  badgeText: string;
}

export interface LevelDef {
  id: number;
  name: string;
  world: WorldId;
  map: string[];
  optimalMoves: number;
  par3: number;
  par2: number;
  colorMatch?: boolean;
}

export interface UndoSnapshot {
  player: Pos;
  boxes: BoxEntity[];
  moves: number;
  pushes: number;
  facing: Direction;
}

export interface ParsedLevel {
  width: number;
  height: number;
  walls: boolean[][];
  targets: boolean[][];
  targetColors: (BlockVariant | null)[][];
  playerStart: Pos;
  boxesStart: BoxEntity[];
  totalTargets: number;
  colorMatch: boolean;
}
