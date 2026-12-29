export type MemoryCardIcon =
  | 'pip'
  | 'milo'
  | 'luna'
  | 'star'
  | 'heart'
  | 'sun'
  | 'flower'
  | 'acorn'
  | 'rainbow'
  | 'butterfly'
  | 'cupcake'
  | 'balloon'
  | 'crown'
  | 'mushroom'
  | 'berry';

export interface MemoryStageDef {
  id: number;
  name: string;
  cols: number;
  rows: number;
  pairs: number;
  /** Maximum flips allowed to earn 3 stars */
  par3: number;
  /** Maximum flips allowed to earn 2 stars */
  par2: number;
  /** Optional opening peek duration in milliseconds (0 = no peek) */
  previewMs: number;
}

export interface MemoryCard {
  id: number;
  pairId: MemoryCardIcon;
  icon: MemoryCardIcon;
  matched: boolean;
}
