import React from 'react';
import { Grid3X3, Home, Play, RotateCcw, Star, Trophy } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { LevelDef } from './types';

interface CelebrationModalProps {
  level: LevelDef;
  moves: number;
  starsEarned: number;
  newStarsAdded: number;
  isLastLevel: boolean;
  onNext: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
  onHome: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  level,
  moves,
  starsEarned,
  newStarsAdded,
  isLastLevel,
  onNext,
  onReplay,
  onOpenLevels,
  onHome,
}) => {
  const { t, fmt } = useI18n();

  const praise =
    starsEarned === 3
      ? t.magicBlocks.praise3
      : starsEarned === 2
        ? t.magicBlocks.praise2
        : t.magicBlocks.praise1;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.magicBlocks.levelCompleteAria}
    >
      <div className="animate-pop-in flex w-full max-w-sm flex-col items-center rounded-[32px] border-4 border-[#fde047] bg-[#fffef5] p-6 text-center shadow-[0_12px_0_#d9a326,0_24px_48px_rgba(20,30,15,0.3)] sm:p-7">
        {isLastLevel ? (
          <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-[#fef08a] text-[#b45309] shadow-inner">
            <Trophy className="h-9 w-9" />
          </div>
        ) : null}

        <p className="text-xs font-extrabold tracking-wide text-[#7c5c19]">
          {fmt(t.magicBlocks.levelLabel, { id: level.id, name: level.name })}
        </p>

        <h2 className="mt-1 font-display text-3xl font-bold text-[#2b4d24]">
          {isLastLevel ? t.magicBlocks.allLevelsBeat : praise}
        </h2>

        {/* Animated Stars */}
        <div className="my-4 flex items-end justify-center gap-3">
          {[1, 2, 3].map((idx) => {
            const active = idx <= starsEarned;
            const isCenter = idx === 2;
            return (
              <div
                key={idx}
                className={active ? 'animate-star-pop' : ''}
                style={{
                  animationDelay: active ? `${idx * 130}ms` : undefined,
                }}
              >
                <Star
                  className={`${isCenter ? 'h-14 w-14 -translate-y-1' : 'h-11 w-11'} ${
                    active
                      ? 'fill-[#fbbf24] text-[#b45309] drop-shadow-[0_3px_0_#d97706]'
                      : 'fill-[#e5e7eb] text-[#cbd5e1]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <p
          className={`mb-2 text-sm font-extrabold tabular-nums ${
            newStarsAdded > 0 ? 'text-[#15803d]' : 'text-[#64748b]'
          }`}
        >
          {newStarsAdded === 1
            ? t.common.newStarAdded
            : newStarsAdded > 1
              ? fmt(t.common.newStarsAdded, { count: newStarsAdded })
              : t.common.alreadyCollectedStars}
        </p>

        <div className="mb-5 flex items-center gap-3 text-sm font-extrabold text-[#495b45] tabular-nums">
          <span>
            {moves} {t.common.moves}
          </span>
          <span aria-hidden="true">·</span>
          <span>3★ {t.common.goal}: {level.par3}</span>
        </div>

        {!isLastLevel ? (
          <button
            type="button"
            onClick={onNext}
            className="toy-btn flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#257a33] bg-[#46c459] px-6 font-display text-xl font-bold text-white shadow-[0_6px_0_#216b2d] hover:bg-[#52d165]"
          >
            <Play className="h-5 w-5 fill-white" />
            <span>{t.common.nextLevel}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenLevels}
            className="toy-btn flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#257a33] bg-[#46c459] px-6 font-display text-xl font-bold text-white shadow-[0_6px_0_#216b2d] hover:bg-[#52d165]"
          >
            <Grid3X3 className="h-5 w-5" />
            <span>{t.common.seeAllLevels}</span>
          </button>
        )}

        <div className="mt-3 grid w-full grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onReplay}
            className="toy-btn flex h-12 items-center justify-center gap-1 rounded-2xl border-2 border-[#d8cbb0] bg-white px-2 font-display text-sm font-bold text-[#4a402e] shadow-[0_4px_0_#bfb08f] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>{t.common.replay}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLevels}
            className="toy-btn flex h-12 items-center justify-center gap-1 rounded-2xl border-2 border-[#d8cbb0] bg-white px-2 font-display text-sm font-bold text-[#4a402e] shadow-[0_4px_0_#bfb08f] whitespace-nowrap"
          >
            <Grid3X3 className="h-4 w-4 shrink-0" />
            <span>{t.common.levels}</span>
          </button>
          <button
            type="button"
            onClick={onHome}
            className="toy-btn flex h-12 items-center justify-center gap-1 rounded-2xl border-2 border-[#d8cbb0] bg-white px-2 font-display text-sm font-bold text-[#4a402e] shadow-[0_4px_0_#bfb08f] whitespace-nowrap"
            aria-label={t.common.goHomeLabel}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>{t.common.home}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
