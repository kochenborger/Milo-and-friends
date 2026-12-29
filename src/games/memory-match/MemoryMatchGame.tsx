import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid3X3,
  Home,
  Lightbulb,
  Music,
  Music2,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { MemoryIconSprite, PlayerSprite } from '../../shared/components/Sprites';
import { useBoardFit } from '../../shared/hooks/useBoardFit';
import { sound } from '../../shared/sound';
import { CharacterId, MiloOutfit } from '../../shared/types';
import {
  areCardsMatching,
  canFlipCard,
  createMemoryDeck,
  findHintPairIds,
  getMemoryStarsForMoves,
  isMemoryComplete,
  MEMORY_MAX_STARS,
  MEMORY_STAGES,
} from './memoryLogic';
import { MemoryCard, MemoryStageDef } from './types';

const MEMORY_ART_URL = '/src/assets/images/card_memory_match_pip_1798420298868.jpg';
const ROMAN_STEPS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

interface MemoryMatchGameProps {
  starsByStage: Record<number, number>;
  bestMovesByStage: Record<number, number>;
  equippedByCharacter: Record<CharacterId, MiloOutfit>;
  muted: boolean;
  musicMuted: boolean;
  onStageComplete: (stageId: number, starsEarned: number, moves: number) => number;
  onCelebrationBurst: (mode: 'sparkle' | 'celebration') => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onBackToPortal: () => void;
}

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({
  starsByStage,
  bestMovesByStage,
  equippedByCharacter,
  muted,
  musicMuted,
  onStageComplete,
  onCelebrationBurst,
  onToggleMute,
  onToggleMusic,
  onBackToPortal,
}) => {
  const { t, fmt } = useI18n();
  const [view, setView] = useState<'STAGES' | 'PLAY'>('STAGES');
  const [stage, setStage] = useState<MemoryStageDef>(MEMORY_STAGES[0]);
  const [cards, setCards] = useState<MemoryCard[]>(() => createMemoryDeck(MEMORY_STAGES[0]));
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [hintIds, setHintIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [pipMood, setPipMood] = useState<'idle' | 'cheer' | 'win'>('idle');
  const [won, setWon] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [newStarsAdded, setNewStarsAdded] = useState(0);
  const [artFailed, setArtFailed] = useState(false);

  const mismatchTimerRef = useRef<number | null>(null);
  const cheerTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const winTimerRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const boardWrapRef = useRef<HTMLDivElement | null>(null);

  const boardFit = useBoardFit(
    boardWrapRef,
    stage.cols,
    stage.rows,
    22,
    24,
    640,
    view === 'PLAY'
  );

  const clearTimers = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    if (cheerTimerRef.current !== null) {
      window.clearTimeout(cheerTimerRef.current);
      cheerTimerRef.current = null;
    }
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    if (winTimerRef.current !== null) {
      window.clearTimeout(winTimerRef.current);
      winTimerRef.current = null;
    }
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const totalMemoryStars = useMemo(
    () => Object.values(starsByStage).reduce((sum, s) => sum + (s || 0), 0),
    [starsByStage]
  );

  const pairsFound = useMemo(
    () => cards.filter((c) => c.matched).length / 2,
    [cards]
  );

  const startStage = useCallback(
    (target: MemoryStageDef) => {
      clearTimers();
      setStage(target);
      setCards(createMemoryDeck(target));
      setOpenIds([]);
      setHintIds([]);
      setMoves(0);
      setLocked(false);
      setPeeking(target.previewMs > 0);
      setPipMood('idle');
      setWon(false);
      setShowWinModal(false);
      setStarsEarned(0);
      setNewStarsAdded(0);
      setView('PLAY');
      if (target.previewMs > 0) {
        peekTimerRef.current = window.setTimeout(() => {
          setPeeking(false);
          peekTimerRef.current = null;
        }, target.previewMs);
      }
    },
    [clearTimers]
  );

  const handleCardPress = useCallback(
    (cardId: number) => {
      if (won || peeking || !canFlipCard(cards, openIds, cardId, locked)) return;
      sound.unlock();
      sound.playFlip();
      setHintIds([]);

      const nextOpen = [...openIds, cardId];
      setOpenIds(nextOpen);

      if (nextOpen.length < 2) return;

      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstId, secondId] = nextOpen;

      if (areCardsMatching(cards, firstId, secondId)) {
        const nextCards = cards.map((c) =>
          c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
        );
        setCards(nextCards);
        setOpenIds([]);

        if (isMemoryComplete(nextCards)) {
          const earned = getMemoryStarsForMoves(stage, nextMoves);
          const added = onStageComplete(stage.id, earned, nextMoves);
          setWon(true);
          setStarsEarned(earned);
          setNewStarsAdded(added);
          setPipMood('win');
          sound.playWin(earned);
          onCelebrationBurst('celebration');
          winTimerRef.current = window.setTimeout(() => {
            setShowWinModal(true);
          }, 520);
        } else {
          sound.playMatch();
          onCelebrationBurst('sparkle');
          setPipMood('cheer');
          if (cheerTimerRef.current !== null) {
            window.clearTimeout(cheerTimerRef.current);
          }
          cheerTimerRef.current = window.setTimeout(() => {
            setPipMood('idle');
          }, 850);
        }
      } else {
        setLocked(true);
        mismatchTimerRef.current = window.setTimeout(() => {
          setOpenIds([]);
          setLocked(false);
          mismatchTimerRef.current = null;
        }, 780);
      }
    },
    [won, peeking, cards, openIds, locked, moves, stage, onStageComplete, onCelebrationBurst]
  );

  const handleHint = useCallback(() => {
    if (won || locked || peeking) return;
    const pair = findHintPairIds(cards);
    if (!pair) return;
    sound.unlock();
    sound.playHint();
    setHintIds(pair);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setHintIds([]);
      hintTimerRef.current = null;
    }, 950);
  }, [won, locked, peeking, cards]);

  const handleRestart = useCallback(() => {
    sound.unlock();
    sound.playRestart();
    startStage(stage);
  }, [startStage, stage]);

  const isLastStage = stage.id >= MEMORY_STAGES.length;
  const stageName = (s: MemoryStageDef) => {
    if (t.memoryMatch.stages[s.id]) return t.memoryMatch.stages[s.id];
    const ch = Math.floor((s.id - 1) / 6);
    const step = (s.id - 1) % 6;
    return `${t.memoryMatch.chapters[ch] || s.name} ${ROMAN_STEPS[step]}`;
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <header className="pt-safe z-20 flex shrink-0 items-center justify-between gap-2 border-b border-white/60 bg-white/85 px-3 py-2 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              clearTimers();
              onBackToPortal();
            }}
            className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#fed7aa] bg-white px-3 font-display text-sm font-bold text-[#7c2d12] shadow-[0_3px_0_#ea9a53] whitespace-nowrap shrink-0"
            aria-label={t.common.goHomeLabel}
          >
            <Home className="h-4 w-4" />
            <span className={view === 'PLAY' ? 'hidden sm:inline' : ''}>
              {t.common.home}
            </span>
          </button>

          {view === 'PLAY' && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                clearTimers();
                setView('STAGES');
              }}
              className="toy-btn flex h-11 items-center gap-1 rounded-2xl border-2 border-[#fed7aa] bg-white px-3 font-display text-sm font-bold text-[#7c2d12] shadow-[0_3px_0_#ea9a53] whitespace-nowrap shrink-0 sm:px-3.5"
              aria-label={t.common.openStagesLabel}
            >
              <Grid3X3 className="h-4 w-4" />
              <span className="hidden sm:inline">{t.common.stages}</span>
            </button>
          )}
        </div>

        <div className="flex min-w-0 flex-col items-center text-center">
          <h1 className="max-w-full truncate font-display text-base font-bold leading-tight text-[#7c2d12] sm:text-xl">
            {view === 'PLAY'
              ? `${stage.id} · ${stageName(stage)}`
              : t.memoryMatch.title}
          </h1>
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#9a3412] tabular-nums">
            <span>
              {view === 'PLAY'
                ? fmt(t.common.worldLabel, { world: Math.floor((stage.id - 1) / 6) + 1 })
                : t.memoryMatch.withPip}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
              {view === 'PLAY'
                ? fmt(t.memoryMatch.pairsCount, {
                    found: pairsFound,
                    total: stage.pairs,
                  })
                : `${totalMemoryStars}/${MEMORY_MAX_STARS}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 bg-white shadow-[0_3px_0_#ea9a53] ${
              musicMuted || muted
                ? 'border-[#e2d8d0] text-[#8c7d70]'
                : 'border-[#fed7aa] text-[#7c2d12]'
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
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#fed7aa] bg-white text-[#7c2d12] shadow-[0_3px_0_#ea9a53]"
            aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {view === 'STAGES' && (
        <main className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          <section className="flex shrink-0 flex-col items-center gap-4 rounded-[32px] border-2 border-white/90 bg-white/85 p-4 shadow-[0_10px_24px_rgba(124,45,18,0.12)] sm:flex-row sm:p-5">
            <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-3xl border-3 border-[#fdba74] bg-[#ffedd5] sm:h-28 sm:w-40">
              {!artFailed ? (
                <img
                  src={MEMORY_ART_URL}
                  alt="Pip"
                  referrerPolicy="no-referrer"
                  onError={() => setArtFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-2">
                  <PlayerSprite
                    character="pip"
                    facing="DOWN"
                    pushing={false}
                    celebrating={false}
                    outfit={equippedByCharacter.pip}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 rounded-2xl border-2 border-white bg-[#fff7ed] p-0.5 shadow-sm">
                  <PlayerSprite
                    character="pip"
                    facing="DOWN"
                    pushing={false}
                    celebrating={false}
                    outfit={equippedByCharacter.pip}
                  />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#7c2d12]">
                    {t.memoryMatch.gardenTitle}
                  </h2>
                  <p className="text-xs font-extrabold text-[#9a3412] sm:text-sm">
                    {t.memoryMatch.gardenSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4 pb-4">
            {Array.from({ length: Math.ceil(MEMORY_STAGES.length / 6) }).map(
              (_, chIdx) => {
                const chapterStages = MEMORY_STAGES.slice(
                  chIdx * 6,
                  chIdx * 6 + 6
                );
                const chapterStars = chapterStages.reduce(
                  (sum, s) => sum + (starsByStage[s.id] || 0),
                  0
                );
                const chapterTitle =
                  t.memoryMatch.chapters[chIdx] || `Chapter ${chIdx + 1}`;
                const sample = chapterStages[0];

                return (
                  <section
                    key={chIdx}
                    className="rounded-3xl border-2 border-white/85 bg-white/82 p-3.5 shadow-[0_8px_20px_rgba(124,45,18,0.1)] backdrop-blur-sm sm:p-5"
                  >
                    <div className="mb-3 flex items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#7c2d12]">
                          {chIdx + 1}. {chapterTitle}
                        </h3>
                        <p className="text-[11px] font-bold text-[#9a3412] tabular-nums">
                          {sample.id}–{chapterStages[chapterStages.length - 1].id} · {sample.cols}×{sample.rows}
                          {sample.previewMs > 0
                            ? ` · ${(sample.previewMs / 1000).toFixed(1)}s`
                            : ` · ${t.memoryMatch.noPeekLabel}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-sm font-extrabold text-[#785100] tabular-nums">
                        <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
                        <span>
                          {chapterStars} / {chapterStages.length * 3}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
                      {chapterStages.map((s) => {
                        const earned = starsByStage[s.id] || 0;
                        const best = bestMovesByStage[s.id];
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              sound.unlock();
                              sound.playClick();
                              startStage(s);
                            }}
                            className="toy-btn flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#fdba74] bg-white p-2 text-center shadow-[0_4px_0_#ea9a53]"
                          >
                            <span className="font-display text-xl font-bold leading-none text-[#7c2d12] tabular-nums">
                              {s.id}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((idx) => (
                                <Star
                                  key={idx}
                                  className={`h-3.5 w-3.5 ${
                                    idx <= earned
                                      ? 'fill-[#fbbf24] text-[#b45309]'
                                      : 'fill-[#f1e6dc] text-[#d6c2b0]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="max-w-full truncate text-[10px] font-extrabold text-[#7c5338] tabular-nums">
                              {best !== undefined ? `${best} ${t.common.flips}` : `3★ ${s.par3}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              }
            )}
          </div>
        </main>
      )}

      {view === 'PLAY' && (
        <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center justify-between gap-1.5 overflow-hidden px-3 pb-2 pt-1.5 sm:px-6 sm:landscape:flex-row sm:landscape:justify-center sm:landscape:gap-5 lg:flex-row lg:justify-center lg:gap-8">
          <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-hidden sm:landscape:h-full lg:h-full lg:max-w-[660px] lg:flex-none lg:justify-center">
            <div className="flex shrink-0 items-center gap-3 text-xs font-extrabold text-[#7c2d12] tabular-nums sm:text-sm sm:landscape:hidden lg:hidden">
              <span>
                {moves} {t.common.flips}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-[#9a3412]">
                <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
                {fmt(t.memoryMatch.goalFlips, { par3: stage.par3 })}
              </span>
            </div>

            <div
              ref={boardWrapRef}
              className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden py-0.5"
            >
              <div
                className="grid max-h-full max-w-full shrink-0 rounded-[24px] border-3 border-[#fdba74] bg-[#fff7ed]/92 p-2 shadow-[0_8px_0_#ea9a53,0_14px_24px_rgba(124,45,18,0.16)]"
                style={{
                  width: boardFit.width > 0 ? `${boardFit.width}px` : 'min(88vw, 380px)',
                  height: boardFit.height > 0 ? `${boardFit.height}px` : undefined,
                  aspectRatio: `${stage.cols} / ${stage.rows}`,
                  gridTemplateColumns: `repeat(${stage.cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${stage.rows}, minmax(0, 1fr))`,
                  gap: stage.rows >= 5 || stage.cols >= 5 ? '5px' : '8px',
                }}
              >
                {cards.map((card) => {
                  const isOpen = peeking || openIds.includes(card.id) || hintIds.includes(card.id);
                  const faceUp = card.matched || isOpen;

                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleCardPress(card.id)}
                      aria-label={
                        faceUp
                          ? fmt(t.memoryMatch.namedCard, { icon: card.icon })
                          : t.memoryMatch.hiddenCard
                      }
                      className="memory-card-perspective h-full w-full rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#f59e0b]"
                    >
                      <div
                        className={`memory-card-inner ${faceUp ? 'is-flipped' : ''}`}
                      >
                        <div className="memory-card-face flex items-center justify-center rounded-xl border-2 border-[#c2410c] bg-gradient-to-br from-[#fb923c] to-[#f97316] shadow-[0_3px_0_#9a3412]">
                          <Star className="h-[46%] w-[46%] fill-[#fef08a]/85 text-[#9a3412]/60" />
                        </div>

                        <div
                          className={`memory-card-face memory-card-front flex items-center justify-center rounded-xl border-2 p-[10%] shadow-[0_3px_0_#cbd5e1] ${
                            card.matched
                              ? 'border-[#22c55e] bg-[#ecfdf5]'
                              : hintIds.includes(card.id)
                                ? 'border-[#f59e0b] bg-[#fef9c3]'
                                : 'border-[#fed7aa] bg-white'
                          }`}
                        >
                          <MemoryIconSprite
                            icon={card.icon}
                            outfit={equippedByCharacter.pip}
                            equippedByCharacter={equippedByCharacter}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-h-[22px] shrink-0 items-center justify-center">
              {peeking && (
                <p className="rounded-xl border-2 border-[#f59e0b] bg-[#fef08a] px-3 py-0.5 text-center text-xs font-extrabold text-[#713f12] shadow-sm">
                  {t.memoryMatch.peekNotice}
                </p>
              )}
            </div>
          </div>

          <aside className="flex w-full shrink-0 flex-col items-center gap-2 sm:landscape:w-44 sm:landscape:rounded-3xl sm:landscape:border-2 sm:landscape:border-white/85 sm:landscape:bg-white/85 sm:landscape:p-3 sm:landscape:shadow-[0_10px_24px_rgba(124,45,18,0.14)] lg:w-68 lg:rounded-[32px] lg:border-2 lg:border-white/85 lg:bg-white/85 lg:p-6 lg:shadow-[0_12px_28px_rgba(124,45,18,0.14)] lg:backdrop-blur-md">
            <div className="flex items-center gap-2.5 sm:landscape:flex-col sm:landscape:text-center lg:flex-col lg:text-center">
              <div className="h-11 w-11 shrink-0 rounded-2xl border-2 border-[#fed7aa] bg-[#fff7ed] p-0.5 shadow-sm sm:h-14 sm:w-14 sm:landscape:max-lg:h-16 sm:landscape:max-lg:w-16 lg:h-32 lg:w-32 lg:rounded-3xl">
                <PlayerSprite
                  character="pip"
                  facing="DOWN"
                  pushing={false}
                  celebrating={pipMood === 'cheer' || pipMood === 'win'}
                  outfit={equippedByCharacter.pip}
                />
              </div>
              <div className="text-left sm:landscape:text-center lg:text-center">
                <p className="font-display text-base font-bold leading-tight text-[#7c2d12] sm:text-lg lg:text-xl">
                  {pipMood === 'win'
                    ? t.memoryMatch.hooray
                    : pipMood === 'cheer'
                      ? t.memoryMatch.niceMatch
                      : 'Pip'}
                </p>
                <p className="hidden font-display text-xl font-bold text-[#7c2d12] tabular-nums sm:landscape:block lg:block lg:text-2xl">
                  {moves} {t.common.flips}
                </p>
                <p className="text-[11px] font-extrabold text-[#9a3412] tabular-nums sm:text-xs">
                  {fmt(t.memoryMatch.parSummary, {
                    par3: stage.par3,
                    par2: stage.par2,
                  })}
                </p>
              </div>
            </div>

            <div className="grid w-full max-w-[300px] grid-cols-2 gap-2 sm:landscape:max-lg:grid-cols-1">
              <button
                type="button"
                disabled={won || locked || peeking}
                onClick={handleHint}
                className="toy-btn flex h-11 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#ca8a04] bg-[#fef08a] px-3 font-display text-sm font-bold text-[#713f12] shadow-[0_4px_0_#a16207] disabled:opacity-45 lg:h-12"
              >
                <Lightbulb className="h-4 w-4" />
                <span>{t.common.hint}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="toy-btn flex h-11 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#fed7aa] bg-white px-3 font-display text-sm font-bold text-[#7c2d12] shadow-[0_4px_0_#ea9a53] lg:h-12"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.common.restart}</span>
              </button>
            </div>
          </aside>
        </main>
      )}

      {showWinModal && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={t.memoryMatch.stageCompleteAria}
        >
          <div className="animate-pop-in flex w-full max-w-sm flex-col items-center rounded-[32px] border-4 border-[#fdba74] bg-[#fffaf5] p-6 text-center shadow-[0_12px_0_#ea9a53,0_24px_48px_rgba(20,15,10,0.3)]">
            <div className="h-20 w-20">
              <PlayerSprite
                character="pip"
                facing="DOWN"
                pushing={false}
                celebrating
                outfit={equippedByCharacter.pip}
              />
            </div>
            <p className="mt-1 text-xs font-extrabold text-[#9a3412]">
              {stage.id} · {stageName(stage)}
            </p>
            <h2 className="mt-0.5 font-display text-3xl font-bold text-[#7c2d12]">
              {starsEarned === 3
                ? t.memoryMatch.superMemory
                : t.memoryMatch.allPairsFound}
            </h2>
            <div className="my-3 flex items-end gap-2">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`${idx === 2 ? 'h-13 w-13 -translate-y-1' : 'h-10 w-10'} ${
                    idx <= starsEarned
                      ? 'fill-[#fbbf24] text-[#b45309]'
                      : 'fill-[#f1e6dc] text-[#d6c2b0]'
                  }`}
                />
              ))}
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
            <p className="mb-4 text-sm font-extrabold text-[#7c5338] tabular-nums">
              {moves} {t.common.flips} · {fmt(t.memoryMatch.goalFlips, { par3: stage.par3 })}
            </p>
            {!isLastStage ? (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  startStage(MEMORY_STAGES[stage.id]);
                }}
                className="toy-btn flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-lg font-bold text-white shadow-[0_5px_0_#216b2d]"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>{t.common.nextStage}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowWinModal(false);
                  setView('STAGES');
                }}
                className="toy-btn flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-lg font-bold text-white shadow-[0_5px_0_#216b2d]"
              >
                <Grid3X3 className="h-5 w-5" />
                <span>{t.common.allStages}</span>
              </button>
            )}
            <div className="mt-3 grid w-full grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#fed7aa] bg-white px-2 font-display text-sm font-bold text-[#7c2d12] shadow-[0_3px_0_#ea9a53] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>{t.common.replay}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowWinModal(false);
                  setView('STAGES');
                }}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#fed7aa] bg-white px-2 font-display text-sm font-bold text-[#7c2d12] shadow-[0_3px_0_#ea9a53] whitespace-nowrap"
              >
                <Grid3X3 className="h-4 w-4 shrink-0" />
                <span>{t.common.stages}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  clearTimers();
                  setShowWinModal(false);
                  onBackToPortal();
                }}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#fed7aa] bg-white px-2 font-display text-sm font-bold text-[#7c2d12] shadow-[0_3px_0_#ea9a53] whitespace-nowrap"
                aria-label={t.common.goHomeLabel}
              >
                <Home className="h-4 w-4 shrink-0" />
                <span>{t.common.home}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
