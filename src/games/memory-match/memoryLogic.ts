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
];

export const MEMORY_STAGES: MemoryStageDef[] = [
  { id: 1, name: 'Sunny Cards', cols: 3, rows: 2, pairs: 3, par3: 5, par2: 7 },
  { id: 2, name: 'Meadow Pairs', cols: 4, rows: 2, pairs: 4, par3: 7, par2: 10 },
  { id: 3, name: 'Picnic Blanket', cols: 4, rows: 3, pairs: 6, par3: 10, par2: 14 },
  { id: 4, name: 'Forest Friends', cols: 4, rows: 3, pairs: 6, par3: 9, par2: 12 },
  { id: 5, name: 'Rainbow Deck', cols: 4, rows: 4, pairs: 8, par3: 14, par2: 19 },
  { id: 6, name: 'Fox Master', cols: 4, rows: 4, pairs: 8, par3: 12, par2: 16 },
];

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

  // Fisher-Yates shuffle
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
