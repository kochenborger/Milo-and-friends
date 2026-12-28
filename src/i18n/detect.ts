import { Locale, SUPPORTED_LOCALES } from './types';

const VALID_LOCALE_IDS = new Set<string>(SUPPORTED_LOCALES.map((l) => l.id));

export function isValidLocale(value: unknown): value is Locale {
  return typeof value === 'string' && VALID_LOCALE_IDS.has(value);
}

/**
 * Maps a raw BCP-47 language tag (e.g. "pt-BR", "pt", "es-MX", "en-GB")
 * to one of our supported app locales, defaulting to "en-US".
 */
export function matchLocaleTag(tag: string | undefined | null): Locale {
  if (!tag || typeof tag !== 'string') return 'en-US';
  const normalized = tag.trim().toLowerCase();
  if (normalized.startsWith('pt')) return 'pt-BR';
  if (normalized.startsWith('es')) return 'es';
  if (normalized.startsWith('en')) return 'en-US';
  return 'en-US';
}

/**
 * Detects the best initial locale from the device/browser preferences.
 */
export function detectDeviceLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en-US';
  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  }
  if (typeof navigator.language === 'string') {
    candidates.push(navigator.language);
  }
  for (const tag of candidates) {
    const normalized = tag.trim().toLowerCase();
    if (normalized.startsWith('pt')) return 'pt-BR';
    if (normalized.startsWith('es')) return 'es';
    if (normalized.startsWith('en')) return 'en-US';
  }
  return 'en-US';
}

export function resolveInitialLocale(savedLocale?: unknown): Locale {
  if (isValidLocale(savedLocale)) return savedLocale;
  return detectDeviceLocale();
}
