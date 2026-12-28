import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { enUS } from './locales/en-US';
import { es } from './locales/es';
import { ptBR } from './locales/pt-BR';
import { Locale, SUPPORTED_LOCALES, TranslationDict } from './types';

export const DICTIONARIES: Record<Locale, TranslationDict> = {
  'en-US': enUS,
  es,
  'pt-BR': ptBR,
};

export function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: TranslationDict;
  fmt: (template: string, vars: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'en-US',
  setLocale: () => {},
  t: enUS,
  fmt: interpolate,
});

export const I18nProvider: React.FC<{
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  children: React.ReactNode;
}> = ({ locale, onChangeLocale, children }) => {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const meta = SUPPORTED_LOCALES.find((l) => l.id === locale);
      document.documentElement.lang = meta ? meta.htmlLang : 'en';
      document.title = DICTIONARIES[locale].portal.title;
    }
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale: onChangeLocale,
      t: DICTIONARIES[locale] || enUS,
      fmt: interpolate,
    }),
    [locale, onChangeLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
