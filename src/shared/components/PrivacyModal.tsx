import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useI18n } from '../../i18n/context';

interface PrivacyModalProps {
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ onClose }) => {
  const { t } = useI18n();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.privacy.title}
    >
      <div className="animate-pop-in relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[32px] border-4 border-[#bbf7d0] bg-[#fcfff9] p-6 shadow-[0_12px_0_#4ade80,0_24px_48px_rgba(20,40,25,0.28)]">
        <button
          type="button"
          onClick={onClose}
          className="toy-btn absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
          aria-label={t.privacy.closeAria}
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 pr-10">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#166534]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#1f441d]">
            {t.privacy.title}
          </h2>
        </div>

        <div className="mt-4 space-y-3 text-sm font-bold leading-relaxed text-[#3d523a]">
          <p>{t.privacy.intro}</p>
          <ul className="space-y-1.5 pl-4 text-[#2f442c]">
            {t.privacy.bullets.map((line, i) => (
              <li key={i}>• {line}</li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed text-[#526950]">
            {t.privacy.footnote}
          </p>
          <p className="pt-1 text-xs text-[#5d735a]">{t.privacy.updated}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="toy-btn mt-5 h-12 w-full rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-base font-bold text-white shadow-[0_5px_0_#216b2d]"
        >
          {t.common.close}
        </button>
      </div>
    </div>
  );
};
