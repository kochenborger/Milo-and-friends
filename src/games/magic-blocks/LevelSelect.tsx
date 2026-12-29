import React from 'react';
import { ChevronLeft, Home, Lock, Star, Volume2, VolumeX } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { LEVELS, TOTAL_POSSIBLE_STARS, WORLDS } from './levels';

interface LevelSelectProps {
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
  bestMovesByLevel: Record<number, number>;
  muted: boolean;
  totalStars: number;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
  onHome: () => void;
  onToggleMute: () => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({
  unlockedLevel,
  starsByLevel,
  bestMovesByLevel,
  muted,
  totalStars,
  onSelectLevel,
  onBack,
  onHome,
  onToggleMute,
}) => {
  const { t } = useI18n();

  return (
    <div className="relative flex h-full w-full flex-col">
      {/* Top Bar */}
      <header className="pt-safe z-20 flex w-full shrink-0 items-center justify-between gap-2 border-b border-white/60 bg-white/75 px-3 py-2.5 backdrop-blur-md sm:gap-4 sm:px-4">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onHome}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_3px_0_#b6caa8] shrink-0"
            aria-label={t.common.goHomeLabel}
          >
            <Home className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onBack}
            className="toy-btn flex h-11 items-center gap-1 rounded-2xl border-2 border-[#d1e2c5] bg-white px-3 font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8] whitespace-nowrap shrink-0 sm:px-3.5 sm:text-base"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>{t.common.back}</span>
          </button>
        </div>

        <h2 className="font-display text-xl font-bold text-[#284724] whitespace-nowrap">
          {t.magicBlocks.selectLevel}
        </h2>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden items-center gap-1 text-sm font-extrabold text-[#5c4814] tabular-nums sm:flex">
            <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
            {totalStars}/{TOTAL_POSSIBLE_STARS}
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
            aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Scrollable Worlds Grid */}
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          {WORLDS.map((world) => {
            const worldLevels = LEVELS.filter((l) => l.world === world.id);
            const worldStars = worldLevels.reduce(
              (sum, l) => sum + (starsByLevel[l.id] || 0),
              0
            );
            const worldCopy = t.magicBlocks.worlds[world.id] || {
              name: world.name,
              subtitle: world.subtitle,
            };
            return (
              <section
                key={world.id}
                className="rounded-3xl border-2 border-white/80 p-4 shadow-[0_8px_20px_rgba(32,58,36,0.12)] backdrop-blur-sm sm:p-6"
                style={{ backgroundColor: `${world.cardBg}ee` }}
              >
                <div className="mb-4 flex items-baseline justify-between gap-2">
                  <div>
                    <h3
                      className="font-display text-2xl font-bold leading-tight"
                      style={{ color: world.badgeText }}
                    >
                      {world.id + 1}. {worldCopy.name}
                    </h3>
                    <p className="text-xs font-bold text-[#526056]">
                      {worldCopy.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-extrabold text-[#785100] tabular-nums">
                    <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
                    <span>
                      {worldStars} / {worldLevels.length * 3}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-3.5">
                  {worldLevels.map((lvl) => {
                    const unlocked = lvl.id <= unlockedLevel;
                    const stars = starsByLevel[lvl.id] || 0;
                    const best = bestMovesByLevel[lvl.id];

                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onSelectLevel(lvl.id)}
                        className={`toy-btn flex min-h-[96px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2.5 text-center ${
                          unlocked
                            ? 'bg-white hover:brightness-[1.02]'
                            : 'cursor-not-allowed border-[#d6dce0] bg-[#eef2f4] opacity-75'
                        }`}
                        style={
                          unlocked
                            ? {
                                borderColor: world.accent,
                                boxShadow: `0 5px 0 ${world.accentDark}`,
                              }
                            : undefined
                        }
                        aria-label={`${lvl.id}: ${lvl.name}`}
                      >
                        {unlocked ? (
                          <>
                            <span
                              className="font-display text-2xl font-bold leading-none tabular-nums"
                              style={{ color: world.badgeText }}
                            >
                              {lvl.id}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((idx) => (
                                <Star
                                  key={idx}
                                  className={`h-4 w-4 ${
                                    idx <= stars
                                      ? 'fill-[#fbbf24] text-[#b45309]'
                                      : 'fill-[#e5e7eb] text-[#cbd5e1]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="max-w-full truncate text-[11px] font-bold text-[#526056]">
                              {best !== undefined ? `${best} ${t.common.moves}` : lvl.name}
                            </span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-6 w-6 text-[#8594a0]" />
                            <span className="font-display text-sm font-bold text-[#758490] tabular-nums">
                              {lvl.id}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
};
