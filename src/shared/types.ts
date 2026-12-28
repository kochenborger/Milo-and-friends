import { Locale } from '../i18n/types';

export type CharacterId = 'milo' | 'pip' | 'luna';

export type PortalScreen =
  | 'PORTAL'
  | 'STYLE_SHOP'
  | 'MAGIC_BLOCKS'
  | 'MEMORY_MATCH'
  | 'COLOR_POP';

export type ShopCategory = 'hat' | 'scarf' | 'outfit' | 'accessory';

export type HatId = 'leaf' | 'sunhat' | 'bandana' | 'wizard' | 'crown';
export type ScarfId = 'orange' | 'ocean' | 'rainbow' | 'royal';
export type OutfitId = 'none' | 'overalls' | 'sweater' | 'knight';
export type AccessoryId = 'none' | 'shades' | 'backpack' | 'flower';

export interface MiloOutfit {
  hat: HatId;
  scarf: ScarfId;
  outfit: OutfitId;
  accessory: AccessoryId;
}

export interface FriendMeta {
  id: CharacterId;
  name: string;
  species: string;
  gameTitle: string;
}

export interface ShopItem {
  id: string;
  category: ShopCategory;
  itemKey: HatId | ScarfId | OutfitId | AccessoryId;
  name: string;
  price: number;
  description: string;
}

export interface SaveData {
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
  bestMovesByLevel: Record<number, number>;
  memoryStarsByStage: Record<number, number>;
  memoryBestMovesByStage: Record<number, number>;
  colorPopStarsByStage: Record<number, number>;
  colorPopBestScoreByStage: Record<number, number>;
  muted: boolean;
  musicMuted: boolean;
  /** Preferred UI language; auto-detected from device locale when unset */
  locale?: Locale;
  /** Spendable stars balance shared across Milo and Friends games */
  starBalance: number;
  /** Owned Style Shop item IDs */
  ownedItems: string[];
  /** Currently equipped cosmetics shared across Milo, Pip, and Luna */
  equipped: MiloOutfit;
}
