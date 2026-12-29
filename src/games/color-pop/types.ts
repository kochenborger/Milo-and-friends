export type ColorPopTileColor = 'red' | 'blue' | 'yellow' | 'purple' | 'green';

export interface ColorPopStageDef {
  id: number;
  name: string;
  cols: number;
  rows: number;
  colorCount: number;
  /** Number of fixed indestructible stone blocks pinned on the board */
  fixedCount: number;
  moves: number;
  targetScore: number;
  par2: number;
  par3: number;
}

export interface ColorPopTile {
  id: number;
  color: ColorPopTileColor;
  /** When true, block is an indestructible fixed stone obstacle */
  fixed?: boolean;
}

export interface ColorPopSnapshot {
  board: (ColorPopTile | null)[][];
  score: number;
  movesLeft: number;
}
