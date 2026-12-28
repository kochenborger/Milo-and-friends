export type MemoryCardIcon =
  | 'milo'
  | 'pip'
  | 'luna'
  | 'star'
  | 'heart'
  | 'sun'
  | 'flower'
  | 'acorn'
  | 'rainbow'
  | 'butterfly'
  | 'cupcake'
  | 'balloon';

export interface MemoryStageDef {
  id: number;
  name: string;
  cols: number;
  rows: number;
  pairs: number;
  par3: number;
  par2: number;
}

export interface MemoryCard {
  id: number;
  pairId: string;
  icon: MemoryCardIcon;
  matched: boolean;
}
