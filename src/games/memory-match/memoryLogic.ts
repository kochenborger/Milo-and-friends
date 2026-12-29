import { MemoryCard, MemoryCardIcon, MemoryStageDef } from './types';

export const MEMORY_ICON_POOL: MemoryCardIcon[] = [
  'pip',
  'milo',
  'luna',
  'star',
  'heart',
  'sun',
  'flower',
  'acorn',
  'rainbow',
  'butterfly',
  'cupcake',
  'balloon',
  'crown',
  'mushroom',
  'berry',
];

// 60 progressive stages (10 worlds × 6 stages).
// Every new world escalates grid size, pair count, or removes opening peek time,
// and strictly tightens flip targets while keeping par3 >= pairs.
const MEMORY_CHAPTER_META: {
  name: string;
  cols: number;
  rows: number;
  pairs: number;
  par3Base: number;
  par2Base: number;
  previewMs: number;
}[] = [
  { name: 'Sunny Cards', cols: 3, rows: 2, pairs: 3, par3Base: 5, par2Base: 8, previewMs: 2000 },
  { name: 'Meadow Pairs', cols: 4, rows: 2, pairs: 4, par3Base: 7, par2Base: 10, previewMs: 1600 },
  { name: 'Picnic Blanket', cols: 5, rows: 2, pairs: 5, par3Base: 9, par2Base: 13, previewMs: 1300 },
  { name: 'Forest Friends', cols: 4, rows: 3, pairs: 6, par3Base: 10, par2Base: 14, previewMs: 1000 },
  { name: 'Rainbow Deck', cols: 4, rows: 4, pairs: 8, par3Base: 14, par2Base: 19, previewMs: 800 },
  { name: 'Berry Garden', cols: 4, rows: 4, pairs: 8, par3Base: 12, par2Base: 17, previewMs: 0 },
  { name: 'Cloud Library', cols: 5, rows: 4, pairs: 10, par3Base: 17, par2Base: 23, previewMs: 800 },
  { name: 'Lantern Tales', cols: 5, rows: 4, pairs: 10, par3Base: 15, par2Base: 20, previewMs: 0 },
  { name: 'Crystal Archive', cols: 4, rows: 6, pairs: 12, par3Base: 19, par2Base: 26, previewMs: 0 },
  { name: 'Fox Master', cols: 5, rows: 6, pairs: 15, par3Base: 24, par2Base: 32, previewMs: 0 },
];

const MEMORY_STAGE_SUFFIXES = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const ORIGINAL_STAGE_NAMES: Record<number, string> = {
  1: 'Sunny Cards',
  2: 'Meadow Pairs',
  3: 'Picnic Blanket',
  4: 'Forest Friends',
  5: 'Rainbow Deck',
  6: 'Fox Master',
};

export const MEMORY_STAGES: MemoryStageDef[] = Array.from({ length: 60 }, (_, idx) => {
  const id = idx + 1;
  const chIdx = Math.floor(idx / 6);
  const step = idx % 6;
  const meta = MEMORY_CHAPTER_META[chIdx];
  const tighten = Math.floor(step / 2); // 0, 0, 1, 1, 2, 2
  const par3 = Math.max(meta.pairs, meta.par3Base - tighten);
  const par2 = Math.max(par3 + 1, meta.par2Base - tighten);
  return {
    id,
    name: ORIGINAL_STAGE_NAMES[id] ?? `${meta.name} ${MEMORY_STAGE_SUFFIXES[step]}`,
    cols: meta.cols,
    rows: meta.rows,
    pairs: meta.pairs,
    par3,
    par2,
    previewMs: meta.previewMs,
  };
});

export const MEMORY_MAX_STARS = MEMORY_STAGES.length * 3;

export function createMemoryDeck(
  stage: MemoryStageDef,
  rng: () => number = Math.random
): MemoryCard[] {
  const icons = MEMORY_ICON_POOL.slice(0, stage.pairs);
  const deck: MemoryCard[] = [];
  let nextId = 1;

  for (const icon of icons) {
    deck.push({ id: nextId++, pairId: icon, icon, matched: false });
    deck.push({ id: nextId++, pairId: icon, icon, matched: false });
  }

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

export function canFlipCard(
  cards: MemoryCard[],
  openIds: number[],
  cardId: number,
  locked: boolean
): boolean {
  if (locked || openIds.length >= 2) return false;
  if (openIds.includes(cardId)) return false;
  const card = cards.find((c) => c.id === cardId);
  return Boolean(card && !card.matched);
}

export function areCardsMatching(
  cards: MemoryCard[],
  idA: number,
  idB: number
): boolean {
  if (idA === idB) return false;
  const a = cards.find((c) => c.id === idA);
  const b = cards.find((c) => c.id === idB);
  if (!a || !b || a.matched || b.matched) return false;
  return a.pairId === b.pairId;
}

export function isMemoryComplete(cards: MemoryCard[]): boolean {
  return cards.length > 0 && cards.every((c) => c.matched);
}

export function getMemoryStarsForMoves(
  stage: MemoryStageDef,
  moves: number
): number {
  if (moves <= stage.par3) return 3;
  if (moves <= stage.par2) return 2;
  return 1;
}

export function findHintPairIds(cards: MemoryCard[]): [number, number] | null {
  const byPair = new Map<string, number>();
  for (const card of cards) {
    if (card.matched) continue;
    const other = byPair.get(card.pairId);
    if (other !== undefined) {
      return [other, card.id];
    }
    byPair.set(card.pairId, card.id);
  }
  return null;
}
