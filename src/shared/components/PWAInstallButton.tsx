import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { t, fmt } = useI18n();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="toy-btn flex h-11 items-center gap-1.5 rounded-2xl border-2 border-[#0284c7] bg-[#e0f2fe] px-3 font-display text-sm font-bold text-[#075985] shadow-[0_3px_0_#0369a1] whitespace-nowrap"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">{t.common.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="toy-btn flex h-11 items-center gap-1.5 rounded-2xl border-2 border-[#0284c7] bg-[#e0f2fe] px-3 font-display text-sm font-bold text-[#075985] shadow-[0_3px_0_#0369a1] whitespace-nowrap"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">{t.common.installApp}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={t.common.installIosTitle}
          >
            <div className="animate-pop-in w-full max-w-sm rounded-3xl border-4 border-white bg-[#f8fdff] p-6 text-center shadow-2xl">
              <h3 className="font-display text-xl font-bold text-[#0c4a6e]">
                {t.common.installIosTitle}
              </h3>
              <p className="mt-3 text-sm font-bold leading-relaxed text-[#334155]">
                {fmt(t.common.installIosStep1, { share: t.common.installIosShare })}
                <br />
                {fmt(t.common.installIosStep2, { add: t.common.installIosAdd })}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="toy-btn mt-5 h-12 w-full rounded-2xl border-2 border-[#0284c7] bg-[#38bdf8] font-display text-base font-bold text-white shadow-[0_4px_0_#0369a1]"
              >
                {t.common.gotIt}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const { t } = useI18n();
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-[76px] left-3 z-40 flex items-center gap-2 rounded-2xl border-2 border-[#b45309] bg-[#fef3c7] px-3 py-1.5 text-xs font-extrabold text-[#78350f] shadow-md"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>{t.common.offlineBanner}</span>
    </div>
  );
};
