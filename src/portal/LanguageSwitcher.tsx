import React, { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { useI18n } from '../i18n/context';
import { Locale, SUPPORTED_LOCALES } from '../i18n/types';

export const LanguageSwitcher: React.FC = () => {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const current =
    SUPPORTED_LOCALES.find((l) => l.id === locale) || SUPPORTED_LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleSelect = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.common.language}
        className="toy-btn flex h-11 items-center gap-1 rounded-2xl border-2 border-[#d1e5c4] bg-white/90 px-2.5 font-display text-xs font-bold text-[#34492c] shadow-[0_3px_0_#b7cfa8] whitespace-nowrap sm:px-3"
      >
        <Globe className="h-4 w-4 shrink-0" />
        <span>{current.shortLabel}</span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.common.language}
          className="animate-pop-in absolute right-0 top-13 z-50 min-w-[168px] overflow-hidden rounded-2xl border-2 border-[#d1e5c4] bg-white p-1.5 shadow-[0_10px_24px_rgba(32,68,46,0.2)]"
        >
          {SUPPORTED_LOCALES.map((item) => {
            const active = item.id === locale;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-display text-sm font-bold transition-colors ${
                  active
                    ? 'bg-[#dcfce7] text-[#166534]'
                    : 'text-[#34492c] hover:bg-[#f4fbf0]'
                }`}
              >
                <span>{item.label}</span>
                {active && <Check className="h-4 w-4 shrink-0 stroke-[3]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
