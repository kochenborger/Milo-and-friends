import { isValidLocale } from '../i18n/detect';
import { DEFAULT_OUTFIT, DEFAULT_OWNED_ITEMS } from './shop';
import { MiloOutfit, SaveData } from './types';

// Keep legacy key so returning players never lose saved stars or outfits.
const STORAGE_KEY = 'blocos_magicos_save_v1';

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  starsByLevel: {},
  bestMovesByLevel: {},
  memoryStarsByStage: {},
  memoryBestMovesByStage: {},
  colorPopStarsByStage: {},
  colorPopBestScoreByStage: {},
  muted: false,
  musicMuted: false,
  locale: undefined,
  starBalance: 0,
  ownedItems: [...DEFAULT_OWNED_ITEMS],
  equipped: { ...DEFAULT_OUTFIT },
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

export function getPlatformTotalStars(
  data: Pick<
    SaveData,
    'starsByLevel' | 'memoryStarsByStage' | 'colorPopStarsByStage'
  >
): number {
  return (
    getTotalStars(data) +
    getMemoryTotalStars(data) +
    getColorPopTotalStars(data)
  );
}

export function migrateSaveData(parsed: Partial<SaveData> | null | undefined): SaveData {
  if (!parsed || typeof parsed !== 'object') {
    return {
      ...DEFAULT_SAVE,
      ownedItems: [...DEFAULT_OWNED_ITEMS],
      equipped: { ...DEFAULT_OUTFIT },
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
  const earnedSoFar =
    sumRecord(starsByLevel) +
    sumRecord(memoryStarsByStage) +
    sumRecord(colorPopStarsByStage);

  const ownedSet = new Set<string>([
    ...DEFAULT_OWNED_ITEMS,
    ...(Array.isArray(parsed.ownedItems) ? parsed.ownedItems : []),
  ]);

  const equipped: MiloOutfit = {
    hat: parsed.equipped?.hat ?? DEFAULT_OUTFIT.hat,
    scarf: parsed.equipped?.scarf ?? DEFAULT_OUTFIT.scarf,
    outfit: parsed.equipped?.outfit ?? DEFAULT_OUTFIT.outfit,
    accessory: parsed.equipped?.accessory ?? DEFAULT_OUTFIT.accessory,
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
    muted: Boolean(parsed.muted),
    musicMuted: Boolean(parsed.musicMuted),
    locale: isValidLocale(parsed.locale) ? parsed.locale : undefined,
    starBalance:
      typeof parsed.starBalance === 'number' && parsed.starBalance >= 0
        ? parsed.starBalance
        : earnedSoFar,
    ownedItems: [...ownedSet],
    equipped,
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
