import React, { useState } from 'react';
import {
  Grid3X3,
  Home,
  Music,
  Music2,
  Play,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { TOTAL_POSSIBLE_STARS } from './levels';

const TITLE_ART_URL = '/src/assets/images/title_mascot_blocks_1798409987746.jpg';

interface TitleScreenProps {
  totalStars: number;
  unlockedLevel: number;
  muted: boolean;
  musicMuted: boolean;
  onPlay: () => void;
  onOpenLevels: () => void;
  onBackToPortal: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  totalStars,
  unlockedLevel,
  muted,
  musicMuted,
  onPlay,
  onOpenLevels,
  onBackToPortal,
  onToggleMute,
  onToggleMusic,
}) => {
  const { t, fmt } = useI18n();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-4 pb-3 pt-safe">
      {/* Compact top bar with Back to Hub */}
      <header className="flex w-full max-w-5xl shrink-0 items-center justify-between py-2">
        <button
          type="button"
          onClick={onBackToPortal}
          className="toy-btn flex h-11 items-center gap-1.5 rounded-2xl border-2 border-[#d1e2c5] bg-white/95 px-3.5 font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8] whitespace-nowrap"
          aria-label={t.common.goHomeLabel}
        >
          <Home className="h-4 w-4" />
          <span>{t.common.home}</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="mr-1 flex items-center gap-1 text-sm font-extrabold text-[#3c4d32] tabular-nums">
            <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
            <span>
              {totalStars}/{TOTAL_POSSIBLE_STARS}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleMusic}
            className={`toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 bg-white/90 shadow-[0_3px_0_#b7cfa8] ${
              musicMuted || muted
                ? 'border-[#d6dce0] text-[#7c8c82]'
                : 'border-[#d1e5c4] text-[#34492c]'
            }`}
            aria-label={musicMuted ? t.common.musicPlay : t.common.musicPause}
          >
            {musicMuted || muted ? (
              <Music2 className="h-5 w-5 opacity-60" />
            ) : (
              <Music className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#d1e5c4] bg-white/90 text-[#34492c] shadow-[0_3px_0_#b7cfa8]"
            aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Center hero showcase */}
      <main className="flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 overflow-y-auto py-2 sm:landscape:flex-row sm:landscape:gap-8 lg:flex-row lg:gap-12">
        <div className="animate-float-slow relative w-[min(52vw,210px)] shrink-0 sm:w-[250px] sm:landscape:max-lg:w-[190px] lg:w-[340px]">
          <div className="overflow-hidden rounded-[36px] border-4 border-white bg-[#d8f1ff] shadow-[0_14px_30px_rgba(32,74,98,0.22),0_6px_0_#a9d5eb]">
            {!imgFailed ? (
              <img
                src={TITLE_ART_URL}
                alt="Milo"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="aspect-square h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-[#bae6fd] to-[#dcfce7] p-8 text-center font-display text-2xl font-bold text-[#1f5927]">
                {t.magicBlocks.title}
              </div>
            )}
          </div>
        </div>

        <div className="flex max-w-md flex-col items-center text-center lg:items-start lg:text-left">
          <h1
            className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-[#274b24] sm:text-6xl"
            style={{
              textWrap: 'balance',
              textShadow: '0 3px 0 rgba(255,255,255,0.9)',
            }}
          >
            {t.magicBlocks.title}
          </h1>

          <p className="mt-2.5 max-w-sm text-base font-bold leading-snug text-[#3d5a3b] sm:text-lg">
            {t.magicBlocks.subtitle}
          </p>

          <div className="mt-5 flex w-full max-w-xs flex-col gap-3 sm:flex-row sm:max-w-none lg:justify-start">
            <button
              type="button"
              onClick={onPlay}
              className="toy-btn flex h-14 flex-1 items-center justify-center gap-2.5 rounded-2xl border-2 border-[#257a33] bg-[#46c459] px-7 font-display text-xl font-bold text-white shadow-[0_6px_0_#216b2d] hover:bg-[#52d165] whitespace-nowrap sm:flex-none"
            >
              <Play className="h-6 w-6 fill-white" />
              <span>
                {unlockedLevel > 1
                  ? fmt(t.magicBlocks.continueLevel, { level: unlockedLevel })
                  : t.common.play}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenLevels}
              className="toy-btn flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-[#d49a35] bg-[#fff5d6] px-6 font-display text-lg font-bold text-[#7a4b00] shadow-[0_6px_0_#c2841d] hover:bg-[#fffae8] whitespace-nowrap"
            >
              <Grid3X3 className="h-5 w-5" />
              <span>{t.common.levels}</span>
            </button>
          </div>

          <p className="mt-4 text-xs font-extrabold text-[#476846] sm:text-sm">
            {t.magicBlocks.controlsHint}
          </p>
        </div>
      </main>

      <div className="h-2 shrink-0" />
    </div>
  );
};
