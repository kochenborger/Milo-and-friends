import React, { useState } from 'react';
import {
  Music,
  Music2,
  Play,
  ShieldCheck,
  Shirt,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { COLOR_POP_MAX_STARS, COLOR_POP_STAGES } from '../games/color-pop/colorPopLogic';
import { LEVELS, TOTAL_POSSIBLE_STARS } from '../games/magic-blocks/levels';
import { MEMORY_MAX_STARS, MEMORY_STAGES } from '../games/memory-match/memoryLogic';
import { STAR_RUN_MAX_STARS, STAR_RUN_STAGES } from '../games/star-run/starRunLogic';
import { useI18n } from '../i18n/context';
import { PWAInstallButton } from '../shared/components/PWAInstallButton';
import { PlayerSprite } from '../shared/components/Sprites';
import { CharacterId, MiloOutfit } from '../shared/types';
import { LanguageSwitcher } from './LanguageSwitcher';

const MAGIC_BLOCKS_ART = '/src/assets/images/title_mascot_blocks_1798409987746.jpg';
const MEMORY_MATCH_ART = '/src/assets/images/card_memory_match_pip_1798420298868.jpg';
const COLOR_POP_ART = '/src/assets/images/card_color_pop_luna_1798420299551.jpg';
const STAR_RUN_ART = '/src/assets/images/card_star_run_koko_1798564381374.jpg';

interface PortalHomeProps {
  starBalance: number;
  magicBlocksStars: number;
  memoryMatchStars: number;
  colorPopStars: number;
  starRunStars: number;
  unlockedLevel: number;
  equippedByCharacter: Record<CharacterId, MiloOutfit>;
  muted: boolean;
  musicMuted: boolean;
  onOpenMagicBlocks: () => void;
  onOpenMemoryMatch: () => void;
  onOpenColorPop: () => void;
  onOpenStarRun: () => void;
  onOpenStyleShop: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenPrivacy: () => void;
}

interface GameCardSpec {
  id: CharacterId;
  title: string;
  friendName: string;
  subtitle: string;
  art: string;
  stars: number;
  maxStars: number;
  ctaLabel: string;
  borderClass: string;
  shadowClass: string;
  btnClass: string;
  onClick: () => void;
}

export const PortalHome: React.FC<PortalHomeProps> = ({
  starBalance,
  magicBlocksStars,
  memoryMatchStars,
  colorPopStars,
  starRunStars,
  unlockedLevel,
  equippedByCharacter,
  muted,
  musicMuted,
  onOpenMagicBlocks,
  onOpenMemoryMatch,
  onOpenColorPop,
  onOpenStarRun,
  onOpenStyleShop,
  onToggleMute,
  onToggleMusic,
  onOpenPrivacy,
}) => {
  const { t, fmt } = useI18n();
  const [failedArt, setFailedArt] = useState<Record<string, boolean>>({});

  const gameCards: GameCardSpec[] = [
    {
      id: 'milo',
      title: t.portal.magicBlocksTitle,
      friendName: 'Milo',
      subtitle: fmt(t.portal.levelsCount, { count: LEVELS.length }),
      art: MAGIC_BLOCKS_ART,
      stars: magicBlocksStars,
      maxStars: TOTAL_POSSIBLE_STARS,
      ctaLabel:
        unlockedLevel > 1
          ? fmt(t.portal.playLevelCount, { level: unlockedLevel })
          : t.common.play,
      borderClass: 'border-[#46c459]',
      shadowClass: 'shadow-[0_8px_0_#216b2d,0_14px_24px_rgba(32,68,46,0.16)]',
      btnClass: 'bg-[#46c459] shadow-[0_3px_0_#216b2d]',
      onClick: onOpenMagicBlocks,
    },
    {
      id: 'pip',
      title: t.portal.memoryMatchTitle,
      friendName: 'Pip',
      subtitle: fmt(t.portal.stagesCount, { count: MEMORY_STAGES.length }),
      art: MEMORY_MATCH_ART,
      stars: memoryMatchStars,
      maxStars: MEMORY_MAX_STARS,
      ctaLabel: t.common.play,
      borderClass: 'border-[#fb923c]',
      shadowClass: 'shadow-[0_8px_0_#c2410c,0_14px_24px_rgba(124,45,18,0.16)]',
      btnClass: 'bg-[#f97316] shadow-[0_3px_0_#c2410c]',
      onClick: onOpenMemoryMatch,
    },
    {
      id: 'luna',
      title: t.portal.colorPopTitle,
      friendName: 'Luna',
      subtitle: fmt(t.portal.stagesCount, { count: COLOR_POP_STAGES.length }),
      art: COLOR_POP_ART,
      stars: colorPopStars,
      maxStars: COLOR_POP_MAX_STARS,
      ctaLabel: t.common.play,
      borderClass: 'border-[#a855f7]',
      shadowClass: 'shadow-[0_8px_0_#6d28d9,0_14px_24px_rgba(76,29,149,0.16)]',
      btnClass: 'bg-[#9333ea] shadow-[0_3px_0_#6d28d9]',
      onClick: onOpenColorPop,
    },
    {
      id: 'koko',
      title: t.portal.starRunTitle,
      friendName: 'Koko',
      subtitle: fmt(t.portal.stagesCount, { count: STAR_RUN_STAGES.length }),
      art: STAR_RUN_ART,
      stars: starRunStars,
      maxStars: STAR_RUN_MAX_STARS,
      ctaLabel: t.common.play,
      borderClass: 'border-[#10b981]',
      shadowClass: 'shadow-[0_8px_0_#047857,0_14px_24px_rgba(6,78,59,0.16)]',
      btnClass: 'bg-[#059669] shadow-[0_3px_0_#047857]',
      onClick: onOpenStarRun,
    },
  ];

  return (
    <div className="relative flex h-full w-full flex-col px-4 pb-2 pt-safe">
      {/* Portal Top Bar */}
      <header className="mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between gap-2 py-2">
        <div
          className="flex h-11 items-center gap-1.5 rounded-2xl border-2 border-[#facc15] bg-[#fffbe0]/95 px-3 text-sm font-extrabold text-[#784900] shadow-[0_3px_0_#d4a017] tabular-nums"
          aria-label={`${starBalance} ${t.common.stars}`}
        >
          <Star className="h-5 w-5 fill-[#fbbf24] text-[#b45309]" />
          <span>{starBalance}</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <PWAInstallButton />
          <LanguageSwitcher />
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

      {/* Scrollable Hub Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-start gap-3 overflow-y-auto py-1.5 sm:gap-4 lg:justify-center">
        {/* Compact Style Shop Header Bar with Milo, Pip & Luna wearing equipped outfit */}
        <section className="flex items-center justify-between gap-2.5 rounded-[24px] border-2 border-white/90 bg-white/85 px-3 py-2.5 shadow-[0_8px_20px_rgba(32,68,46,0.11)] backdrop-blur-sm sm:gap-4 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <div className="flex shrink-0 items-end -space-x-2.5">
              {(['pip', 'milo', 'luna', 'koko'] as CharacterId[]).map((charId, idx) => (
                <div
                  key={charId}
                  className={`rounded-2xl border-2 border-white bg-[#dff4ff] p-0.5 shadow-[0_3px_0_#a9d5eb] ${
                    idx === 1
                      ? 'z-10 h-12 w-12 sm:h-14 sm:w-14'
                      : 'h-9 w-9 sm:h-11 sm:w-11'
                  }`}
                >
                  <PlayerSprite
                    character={charId}
                    facing="DOWN"
                    pushing={false}
                    celebrating={false}
                    outfit={equippedByCharacter[charId]}
                  />
                </div>
              ))}
            </div>

            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-bold leading-tight text-[#254722] sm:text-2xl">
                {t.portal.title}
              </h1>
              <p className="hidden truncate text-xs font-bold text-[#466144] sm:block sm:text-sm">
                {t.portal.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenStyleShop}
            className="toy-btn flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#c27803] bg-[#fbbf24] px-3.5 font-display text-sm font-bold text-[#5c3600] shadow-[0_4px_0_#b46b00] hover:bg-[#fcd34d] whitespace-nowrap sm:h-12 sm:px-5 sm:text-base"
          >
            <Shirt className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            <span>{t.portal.styleShop}</span>
          </button>
        </section>

        {/* All 3 Playable Mini-Game Cards */}
        <section>
          <div className="mb-2 flex items-baseline justify-between px-1">
            <h2 className="font-display text-lg font-bold text-[#254722] sm:text-xl">
              {t.portal.miniGames}
            </h2>
            <span className="text-xs font-extrabold text-[#496346] tabular-nums">
              {fmt(t.portal.gamesCountSummary, {
                games: 4,
                stars:
                  magicBlocksStars +
                  memoryMatchStars +
                  colorPopStars +
                  starRunStars,
                max:
                  TOTAL_POSSIBLE_STARS +
                  MEMORY_MAX_STARS +
                  COLOR_POP_MAX_STARS +
                  STAR_RUN_MAX_STARS,
              })}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
            {gameCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className={`toy-btn group flex flex-col overflow-hidden rounded-[28px] border-3 ${card.borderClass} bg-white text-left ${card.shadowClass}`}
              >
                <div className="relative h-36 w-full overflow-hidden bg-[#dff4ff] sm:h-40">
                  {!failedArt[card.id] ? (
                    <img
                      src={card.art}
                      alt={`${card.title} — ${card.friendName}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedArt((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-4">
                      <PlayerSprite
                        character={card.id}
                        facing="DOWN"
                        pushing={false}
                        celebrating={false}
                        outfit={equippedByCharacter[card.id]}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold text-[#254421] sm:text-xl">
                        {card.title}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#51664f] tabular-nums">
                        <span>{card.friendName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{card.subtitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-[#7c5300]">
                          <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
                          {card.stars}/{card.maxStars}
                        </span>
                      </div>
                    </div>

                    <div className="h-11 w-11 shrink-0 rounded-2xl border-2 border-[#e7efe3] bg-[#f4fbf0] p-0.5 sm:h-12 sm:w-12">
                      <PlayerSprite
                        character={card.id}
                        facing="DOWN"
                        pushing={false}
                        celebrating={false}
                        outfit={equippedByCharacter[card.id]}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-display text-sm font-bold text-white ${card.btnClass}`}
                    >
                      <Play className="h-4 w-4 fill-white" />
                      {card.ctaLabel}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Families-Policy footer */}
      <footer className="flex w-full shrink-0 items-center justify-center gap-3 py-1 text-xs font-bold text-[#3f593c]">
        <span>{t.portal.footerSafe}</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="inline-flex items-center gap-1 underline decoration-[#5c7d59]/60 underline-offset-2 hover:text-[#1f441d]"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t.portal.privacy}</span>
        </button>
      </footer>
    </div>
  );
};
