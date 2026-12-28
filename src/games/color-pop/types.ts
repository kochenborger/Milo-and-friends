export type ColorPopTileColor = 'red' | 'blue' | 'yellow' | 'purple' | 'green';

export interface ColorPopStageDef {
  id: number;
  name: string;
  cols: number;
  rows: number;
  colorCount: number;
  moves: number;
  targetScore: number;
  par2: number;
  par3: number;
}

export interface ColorPopTile {
  id: number;
  color: ColorPopTileColor;
}

export interface ColorPopSnapshot {
  board: (ColorPopTile | null)[][];
  score: number;
  movesLeft: number;
}
