import React, { useEffect } from 'react';
import { useI18n } from '../../i18n/context';
import {
  isNativeAndroidOrIOS,
  showBottomBannerAd,
  syncAdsMutedState,
} from '../ads';

interface AdBannerSlotProps {
  muted: boolean;
}

/**
 * Reserves a dedicated bottom edge strip strictly separated from interactive
 * gameplay controls to prevent accidental taps (Google Play Families Policy).
 * On native Android via Capacitor, the native AdMob banner occupies this slot.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({ muted }) => {
  const { t } = useI18n();
  const isNative = isNativeAndroidOrIOS();

  useEffect(() => {
    void showBottomBannerAd();
  }, []);

  useEffect(() => {
    void syncAdsMutedState(muted);
  }, [muted]);

  return (
    <div
      className="relative z-30 flex w-full shrink-0 flex-col items-center justify-center border-t-2 border-[#d4e0ce] bg-[#f4f8f1]/95 backdrop-blur-sm"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      aria-label={t.common.adAreaLabel}
    >
      {/* Dedicated buffer gap separating controls from the ad banner */}
      <div className="h-1.5 w-full bg-[#e6efe1]" aria-hidden="true" />

      <div className="flex h-[54px] w-full items-center justify-center px-3">
        {!isNative ? (
          <div className="flex h-[46px] w-full max-w-[320px] items-center justify-center rounded-lg border border-dashed border-[#b6c6af] bg-white/80 text-[11px] font-bold tracking-wide text-[#6b7d64]">
            {t.common.adBannerSpace}
          </div>
        ) : (
          <div className="h-[50px] w-[320px]" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
