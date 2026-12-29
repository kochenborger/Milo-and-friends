import { isValidLocale } from '../i18n/detect';
import {
  cloneDefaultEquippedByCharacter,
  cloneDefaultOwnedByCharacter,
  DEFAULT_OUTFIT_BY_CHARACTER,
  DEFAULT_OWNED_BY_CHARACTER,
  SHOP_ITEMS,
} from './shop';
import { CharacterId, MiloOutfit, SaveData } from './types';

// Keep legacy key so returning players never lose saved stars or outfits.
const STORAGE_KEY = 'blocos_magicos_save_v1';

const LEGACY_MILO_ITEM_MAP: Record<string, string> = {
  hat_leaf: 'milo_hat_leaf',
  hat_sunhat: 'milo_hat_sunhat',
  scarf_orange: 'milo_scarf_orange',
  outfit_none: 'milo_outfit_none',
  outfit_overalls: 'milo_outfit_overalls',
  accessory_none: 'milo_accessory_none',
  accessory_backpack: 'milo_accessory_backpack',
};

const VALID_IDS_BY_CHARACTER: Record<CharacterId, Set<string>> = {
  milo: new Set(SHOP_ITEMS.filter((i) => i.character === 'milo').map((i) => i.id)),
  pip: new Set(SHOP_ITEMS.filter((i) => i.character === 'pip').map((i) => i.id)),
  luna: new Set(SHOP_ITEMS.filter((i) => i.character === 'luna').map((i) => i.id)),
  koko: new Set(SHOP_ITEMS.filter((i) => i.character === 'koko').map((i) => i.id)),
};

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  starsByLevel: {},
  bestMovesByLevel: {},
  memoryStarsByStage: {},
  memoryBestMovesByStage: {},
  colorPopStarsByStage: {},
  colorPopBestScoreByStage: {},
  starRunStarsByStage: {},
  starRunBestTimeByStage: {},
  muted: false,
  musicMuted: false,
  locale: undefined,
  starBalance: 0,
  ownedItemsByCharacter: cloneDefaultOwnedByCharacter(),
  equippedByCharacter: cloneDefaultEquippedByCharacter(),
  firstStarShopRedirectDone: false,
};

function sumRecord(rec: Record<number, number>): number {
  return Object.values(rec).reduce((sum, s) => sum + (s || 0), 0);
}

export function getTotalStars(data: Pick<SaveData, 'starsByLevel'>): number {
  return sumRecord(data.starsByLevel);
}

export function getMemoryTotalStars(
  data: Pick<SaveData, 'memoryStarsByStage'>
): number {
  return sumRecord(data.memoryStarsByStage);
}

export function getColorPopTotalStars(
  data: Pick<SaveData, 'colorPopStarsByStage'>
): number {
  return sumRecord(data.colorPopStarsByStage);
}

export function getStarRunTotalStars(
  data: Pick<SaveData, 'starRunStarsByStage'>
): number {
  return sumRecord(data.starRunStarsByStage);
}

export function getPlatformTotalStars(
  data: Pick<
    SaveData,
    | 'starsByLevel'
    | 'memoryStarsByStage'
    | 'colorPopStarsByStage'
    | 'starRunStarsByStage'
  >
): number {
  return (
    getTotalStars(data) +
    getMemoryTotalStars(data) +
    getColorPopTotalStars(data) +
    getStarRunTotalStars(data)
  );
}

function sanitizeOutfitForCharacter(
  character: CharacterId,
  candidate: Partial<MiloOutfit> | undefined,
  ownedSet: Set<string>
): MiloOutfit {
  const defaults = DEFAULT_OUTFIT_BY_CHARACTER[character];
  if (!candidate || typeof candidate !== 'object') {
    return { ...defaults };
  }

  const pick = <K extends keyof MiloOutfit>(cat: K): MiloOutfit[K] => {
    const rawKey = candidate[cat];
    if (typeof rawKey !== 'string') return defaults[cat];
    const match = SHOP_ITEMS.find(
      (i) => i.character === character && i.category === cat && i.itemKey === rawKey
    );
    if (match && ownedSet.has(match.id)) {
      return match.itemKey as MiloOutfit[K];
    }
    return defaults[cat];
  };

  return {
    hat: pick('hat'),
    scarf: pick('scarf'),
    outfit: pick('outfit'),
    costume: pick('costume'),
    accessory: pick('accessory'),
  };
}

export function migrateSaveData(parsed: Partial<SaveData> | null | undefined): SaveData {
  if (!parsed || typeof parsed !== 'object') {
    return {
      ...DEFAULT_SAVE,
      ownedItemsByCharacter: cloneDefaultOwnedByCharacter(),
      equippedByCharacter: cloneDefaultEquippedByCharacter(),
    };
  }

  const starsByLevel =
    parsed.starsByLevel && typeof parsed.starsByLevel === 'object'
      ? parsed.starsByLevel
      : {};
  const memoryStarsByStage =
    parsed.memoryStarsByStage && typeof parsed.memoryStarsByStage === 'object'
      ? parsed.memoryStarsByStage
      : {};
  const colorPopStarsByStage =
    parsed.colorPopStarsByStage && typeof parsed.colorPopStarsByStage === 'object'
      ? parsed.colorPopStarsByStage
      : {};
  const starRunStarsByStage: Record<number, number> = {};
  if (parsed.starRunStarsByStage && typeof parsed.starRunStarsByStage === 'object') {
    for (const [k, v] of Object.entries(parsed.starRunStarsByStage)) {
      const stageId = Number(k);
      if (Number.isInteger(stageId) && stageId >= 1 && typeof v === 'number' && Number.isFinite(v)) {
        const clamped = Math.max(0, Math.min(1, Math.floor(v)));
        if (clamped > 0) starRunStarsByStage[stageId] = clamped;
      }
    }
  }
  const earnedSoFar =
    sumRecord(starsByLevel) +
    sumRecord(memoryStarsByStage) +
    sumRecord(colorPopStarsByStage) +
    sumRecord(starRunStarsByStage);

  const ownedByCharRaw =
    parsed.ownedItemsByCharacter && typeof parsed.ownedItemsByCharacter === 'object'
      ? parsed.ownedItemsByCharacter
      : undefined;

  const ownedSets: Record<CharacterId, Set<string>> = {
    milo: new Set(DEFAULT_OWNED_BY_CHARACTER.milo),
    pip: new Set(DEFAULT_OWNED_BY_CHARACTER.pip),
    luna: new Set(DEFAULT_OWNED_BY_CHARACTER.luna),
    koko: new Set(DEFAULT_OWNED_BY_CHARACTER.koko),
  };

  for (const charId of ['milo', 'pip', 'luna', 'koko'] as CharacterId[]) {
    const arr = ownedByCharRaw?.[charId];
    if (Array.isArray(arr)) {
      for (const id of arr) {
        if (typeof id === 'string' && VALID_IDS_BY_CHARACTER[charId].has(id)) {
          ownedSets[charId].add(id);
        }
      }
    }
  }

  // Legacy migration: map older shared Milo item IDs ONLY into Milo's exclusive wardrobe.
  if (!ownedByCharRaw && Array.isArray(parsed.ownedItems)) {
    for (const legacyId of parsed.ownedItems) {
      if (typeof legacyId !== 'string') continue;
      const mapped = LEGACY_MILO_ITEM_MAP[legacyId];
      if (mapped && VALID_IDS_BY_CHARACTER.milo.has(mapped)) {
        ownedSets.milo.add(mapped);
      }
    }
  }

  const equippedByCharRaw =
    parsed.equippedByCharacter && typeof parsed.equippedByCharacter === 'object'
      ? parsed.equippedByCharacter
      : undefined;

  const equippedByCharacter: Record<CharacterId, MiloOutfit> = {
    milo: sanitizeOutfitForCharacter(
      'milo',
      equippedByCharRaw?.milo ?? (!equippedByCharRaw ? parsed.equipped : undefined),
      ownedSets.milo
    ),
    pip: sanitizeOutfitForCharacter('pip', equippedByCharRaw?.pip, ownedSets.pip),
    luna: sanitizeOutfitForCharacter('luna', equippedByCharRaw?.luna, ownedSets.luna),
    koko: sanitizeOutfitForCharacter('koko', equippedByCharRaw?.koko, ownedSets.koko),
  };

  return {
    unlockedLevel:
      typeof parsed.unlockedLevel === 'number' && parsed.unlockedLevel >= 1
        ? parsed.unlockedLevel
        : 1,
    starsByLevel,
    bestMovesByLevel:
      parsed.bestMovesByLevel && typeof parsed.bestMovesByLevel === 'object'
        ? parsed.bestMovesByLevel
        : {},
    memoryStarsByStage,
    memoryBestMovesByStage:
      parsed.memoryBestMovesByStage &&
      typeof parsed.memoryBestMovesByStage === 'object'
        ? parsed.memoryBestMovesByStage
        : {},
    colorPopStarsByStage,
    colorPopBestScoreByStage:
      parsed.colorPopBestScoreByStage &&
      typeof parsed.colorPopBestScoreByStage === 'object'
        ? parsed.colorPopBestScoreByStage
        : {},
    starRunStarsByStage,
    starRunBestTimeByStage:
      parsed.starRunBestTimeByStage &&
      typeof parsed.starRunBestTimeByStage === 'object'
        ? parsed.starRunBestTimeByStage
        : {},
    muted: Boolean(parsed.muted),
    musicMuted: Boolean(parsed.musicMuted),
    locale: isValidLocale(parsed.locale) ? parsed.locale : undefined,
    starBalance:
      typeof parsed.starBalance === 'number' && parsed.starBalance >= 0
        ? parsed.starBalance
        : earnedSoFar,
    ownedItemsByCharacter: {
      milo: [...ownedSets.milo],
      pip: [...ownedSets.pip],
      luna: [...ownedSets.luna],
      koko: [...ownedSets.koko],
    },
    equippedByCharacter,
    firstStarShopRedirectDone:
      typeof parsed.firstStarShopRedirectDone === 'boolean'
        ? parsed.firstStarShopRedirectDone
        : earnedSoFar > 0,
  };
}

export function loadSaveData(): SaveData {
  if (typeof window === 'undefined') {
    return migrateSaveData(null);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return migrateSaveData(null);
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return migrateSaveData(parsed);
  } catch {
    return migrateSaveData(null);
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
