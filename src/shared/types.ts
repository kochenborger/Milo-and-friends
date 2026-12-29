import { Locale } from '../i18n/types';

export type CharacterId = 'milo' | 'pip' | 'luna';

export type PortalScreen =
  | 'PORTAL'
  | 'STYLE_SHOP'
  | 'MAGIC_BLOCKS'
  | 'MEMORY_MATCH'
  | 'COLOR_POP';

export type ShopCategory = 'hat' | 'scarf' | 'outfit' | 'costume' | 'accessory';

export type HatId =
  | 'leaf'
  | 'sunhat'
  | 'pirate_hat'
  | 'knight_helm'
  | 'astro_helmet'
  | 'dragon_hood'
  | 'acorn_cap'
  | 'cozy_beanie'
  | 'detective_cap'
  | 'wizard'
  | 'viking_helm'
  | 'crown'
  | 'blossom_beret'
  | 'daisy_crown'
  | 'witch_hat'
  | 'fairy_tiara'
  | 'space_bubble'
  | 'star_crown';

export type ScarfId =
  | 'orange'
  | 'meadow_band'
  | 'vampire_cape'
  | 'knight_cape'
  | 'hero_cape'
  | 'autumn_scarf'
  | 'ocean'
  | 'tartan_scarf'
  | 'vampire_cloak'
  | 'wizard_cloak'
  | 'berry_scarf'
  | 'lavender_bow'
  | 'rainbow'
  | 'bat_cape'
  | 'fairy_wings';

export type OutfitId =
  | 'none'
  | 'overalls'
  | 'ranger_vest'
  | 'sailor_shirt'
  | 'royal_tunic'
  | 'forest_tunic'
  | 'sweater'
  | 'detective_coat'
  | 'noble_doublet'
  | 'ribbon_dress'
  | 'cloud_sweater'
  | 'star_dress'
  | 'royal_gown';

export type CostumeId =
  | 'none'
  | 'warrior'
  | 'astronaut'
  | 'vampire'
  | 'pirate'
  | 'paladin'
  | 'wizard_costume'
  | 'robin'
  | 'witch'
  | 'valkyrie'
  | 'fairy';

export type AccessoryId =
  | 'none'
  | 'clover_pin'
  | 'backpack'
  | 'wood_shield'
  | 'carrot_wand'
  | 'round_glasses'
  | 'maple_pin'
  | 'shades'
  | 'magnifier'
  | 'lantern_satchel'
  | 'magic_tome'
  | 'flower'
  | 'star_wand'
  | 'mini_broom'
  | 'heart_glasses'
  | 'moon_purse';

export interface MiloOutfit {
  hat: HatId;
  scarf: ScarfId;
  outfit: OutfitId;
  costume: CostumeId;
  accessory: AccessoryId;
}

export type FriendOutfit = MiloOutfit;

export interface FriendMeta {
  id: CharacterId;
  name: string;
  species: string;
  gameTitle: string;
}

export interface ShopItem {
  id: string;
  character: CharacterId;
  category: ShopCategory;
  itemKey: HatId | ScarfId | OutfitId | CostumeId | AccessoryId;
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
  /** Exclusive owned Style Shop item IDs per character */
  ownedItemsByCharacter: Record<CharacterId, string[]>;
  /** Currently equipped cosmetics per character */
  equippedByCharacter: Record<CharacterId, MiloOutfit>;
  /** Legacy fields kept optional for smooth migration of older saves */
  ownedItems?: string[];
  equipped?: Partial<MiloOutfit>;
  /** True after auto-redirecting the player to the Style Shop on their very first star */
  firstStarShopRedirectDone?: boolean;
}
