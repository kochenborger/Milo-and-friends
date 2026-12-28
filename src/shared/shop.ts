import { FriendMeta, MiloOutfit, SaveData, ShopCategory, ShopItem } from './types';

export const FRIENDS: FriendMeta[] = [
  { id: 'milo', name: 'Milo', species: 'Bunny', gameTitle: 'Magic Blocks' },
  { id: 'pip', name: 'Pip', species: 'Fox', gameTitle: 'Memory Match' },
  { id: 'luna', name: 'Luna', species: 'Kitten', gameTitle: 'Color Pop' },
];

export const DEFAULT_OUTFIT: MiloOutfit = {
  hat: 'leaf',
  scarf: 'orange',
  outfit: 'none',
  accessory: 'none',
};

export const SHOP_CATEGORIES: { id: ShopCategory; label: string }[] = [
  { id: 'hat', label: 'Hats' },
  { id: 'scarf', label: 'Scarves' },
  { id: 'outfit', label: 'Outfits' },
  { id: 'accessory', label: 'Extras' },
];

export const SHOP_ITEMS: ShopItem[] = [
  // HATS
  {
    id: 'hat_leaf',
    category: 'hat',
    itemKey: 'leaf',
    name: 'Leaf Cap',
    price: 0,
    description: 'Milo’s classic green cap',
  },
  {
    id: 'hat_sunhat',
    category: 'hat',
    itemKey: 'sunhat',
    name: 'Sun Hat',
    price: 4,
    description: 'Straw hat for beach days',
  },
  {
    id: 'hat_bandana',
    category: 'hat',
    itemKey: 'bandana',
    name: 'Captain Bandana',
    price: 8,
    description: 'Bright coral explorer style',
  },
  {
    id: 'hat_wizard',
    category: 'hat',
    itemKey: 'wizard',
    name: 'Wizard Hat',
    price: 12,
    description: 'Starry hat for magic puzzles',
  },
  {
    id: 'hat_crown',
    category: 'hat',
    itemKey: 'crown',
    name: 'Golden Crown',
    price: 18,
    description: 'Royal crown of Starlight Castle',
  },

  // SCARVES
  {
    id: 'scarf_orange',
    category: 'scarf',
    itemKey: 'orange',
    name: 'Sunny Scarf',
    price: 0,
    description: 'Warm tangerine scarf',
  },
  {
    id: 'scarf_ocean',
    category: 'scarf',
    itemKey: 'ocean',
    name: 'Ocean Scarf',
    price: 3,
    description: 'Cool sky-blue breeze scarf',
  },
  {
    id: 'scarf_rainbow',
    category: 'scarf',
    itemKey: 'rainbow',
    name: 'Rainbow Scarf',
    price: 9,
    description: 'Stripes from Rainbow Village',
  },
  {
    id: 'scarf_royal',
    category: 'scarf',
    itemKey: 'royal',
    name: 'Royal Cape',
    price: 15,
    description: 'Velvet cape with gold clasp',
  },

  // OUTFITS
  {
    id: 'outfit_none',
    category: 'outfit',
    itemKey: 'none',
    name: 'Classic Fur',
    price: 0,
    description: 'Milo’s cozy natural look',
  },
  {
    id: 'outfit_overalls',
    category: 'outfit',
    itemKey: 'overalls',
    name: 'Blue Overalls',
    price: 6,
    description: 'Ready for garden adventures',
  },
  {
    id: 'outfit_sweater',
    category: 'outfit',
    itemKey: 'sweater',
    name: 'Star Sweater',
    price: 10,
    description: 'Soft lavender sweater',
  },
  {
    id: 'outfit_knight',
    category: 'outfit',
    itemKey: 'knight',
    name: 'Knight Tunic',
    price: 16,
    description: 'Shimmering castle tunic',
  },

  // ACCESSORIES
  {
    id: 'accessory_none',
    category: 'accessory',
    itemKey: 'none',
    name: 'None',
    price: 0,
    description: 'Clean and simple',
  },
  {
    id: 'accessory_flower',
    category: 'accessory',
    itemKey: 'flower',
    name: 'Daisy Pin',
    price: 3,
    description: 'Fresh meadow daisy',
  },
  {
    id: 'accessory_shades',
    category: 'accessory',
    itemKey: 'shades',
    name: 'Cool Shades',
    price: 7,
    description: 'Sunny-day sunglasses',
  },
  {
    id: 'accessory_backpack',
    category: 'accessory',
    itemKey: 'backpack',
    name: 'Star Pack',
    price: 11,
    description: 'Golden adventure backpack',
  },
];

export const DEFAULT_OWNED_ITEMS: string[] = SHOP_ITEMS.filter(
  (item) => item.price === 0
).map((item) => item.id);

export type ShopWalletState = Pick<SaveData, 'starBalance' | 'ownedItems' | 'equipped'>;

export interface ShopActionResult {
  ok: boolean;
  reason?: 'NOT_FOUND' | 'ALREADY_OWNED' | 'NOT_ENOUGH_STARS' | 'NOT_OWNED';
  state: ShopWalletState;
}

/**
 * Pure, testable purchase + auto-equip transition.
 * Guarantees items cannot be bought twice or without sufficient stars.
 */
export function buyShopItem(
  state: ShopWalletState,
  itemId: string
): ShopActionResult {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: 'NOT_FOUND', state };
  if (state.ownedItems.includes(item.id)) {
    return { ok: false, reason: 'ALREADY_OWNED', state };
  }
  if (state.starBalance < item.price) {
    return { ok: false, reason: 'NOT_ENOUGH_STARS', state };
  }
  return {
    ok: true,
    state: {
      starBalance: state.starBalance - item.price,
      ownedItems: [...state.ownedItems, item.id],
      equipped: {
        ...state.equipped,
        [item.category]: item.itemKey,
      },
    },
  };
}

/**
 * Pure, testable equip transition.
 * Guarantees unowned items can never be equipped.
 */
export function equipShopItem(
  state: ShopWalletState,
  itemId: string
): ShopActionResult {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: 'NOT_FOUND', state };
  if (!state.ownedItems.includes(item.id)) {
    return { ok: false, reason: 'NOT_OWNED', state };
  }
  return {
    ok: true,
    state: {
      ...state,
      equipped: {
        ...state.equipped,
        [item.category]: item.itemKey,
      },
    },
  };
}

/**
 * Shared earn-once star crediting across Magic Blocks, Memory Match, and Color Pop.
 * Only adds newly earned stars above the previous best for that level/stage.
 */
export function applyEarnOnceStars(
  starBalance: number,
  record: Record<number, number>,
  stageId: number,
  starsEarned: number
): { nextBalance: number; nextRecord: Record<number, number>; delta: number } {
  const clamped = Math.max(0, Math.min(3, Math.floor(starsEarned)));
  const prevStars = record[stageId] || 0;
  const delta = Math.max(0, clamped - prevStars);
  return {
    nextBalance: starBalance + delta,
    nextRecord: {
      ...record,
      [stageId]: Math.max(prevStars, clamped),
    },
    delta,
  };
}

/**
 * Adds bonus stars earned from watching an optional rewarded video ad.
 */
export function addRewardedStars(starBalance: number, amount = 1): number {
  const safeBalance =
    typeof starBalance === 'number' && Number.isFinite(starBalance) && starBalance >= 0
      ? Math.floor(starBalance)
      : 0;
  const safeAmount =
    typeof amount === 'number' && Number.isFinite(amount) && amount > 0
      ? Math.floor(amount)
      : 0;
  return safeBalance + safeAmount;
}
