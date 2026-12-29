import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid3X3,
  Hand,
  Home,
  Lightbulb,
  Music,
  Music2,
  Play,
  RotateCcw,
  Star,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import {
  ColorPopStoneSprite,
  ColorPopTileSprite,
  PlayerSprite,
} from '../../shared/components/Sprites';
import { useBoardFit } from '../../shared/hooks/useBoardFit';
import { sound } from '../../shared/sound';
import { MiloOutfit } from '../../shared/types';
import {
  applyPopCluster,
  cloneBoard,
  COLOR_POP_MAX_STARS,
  COLOR_POP_STAGES,
  createColorPopBoard,
  findConnectedCluster,
  findLargestCluster,
  getColorPopStarsForScore,
  GridCoord,
  isFixedStone,
  resolveColorPopPostMove,
  scoreForClusterSize,
} from './colorPopLogic';
import { ColorPopSnapshot, ColorPopStageDef, ColorPopTile } from './types';

const ROMAN_STEPS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const COLOR_POP_ART_URL = '/src/assets/images/card_color_pop_luna_1798420299551.jpg';

interface ColorPopGameProps {
  starsByStage: Record<number, number>;
  bestScoreByStage: Record<number, number>;
  outfit: MiloOutfit;
  muted: boolean;
  musicMuted: boolean;
  onStageComplete: (stageId: number, starsEarned: number, score: number) => number;
  onCelebrationBurst: (mode: 'sparkle' | 'celebration') => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onBackToPortal: () => void;
}

export const ColorPopGame: React.FC<ColorPopGameProps> = ({
  starsByStage,
  bestScoreByStage,
  outfit,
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
  const [stage, setStage] = useState<ColorPopStageDef>(COLOR_POP_STAGES[0]);
  const [board, setBoard] = useState<(ColorPopTile | null)[][]>(() =>
    createColorPopBoard(COLOR_POP_STAGES[0])
  );
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(COLOR_POP_STAGES[0].moves);
  const [history, setHistory] = useState<ColorPopSnapshot[]>([]);
  const [hoveredKeys, setHoveredKeys] = useState<Set<string>>(new Set());
  const [hintKeys, setHintKeys] = useState<Set<string>>(new Set());
  const [hintAnchorKey, setHintAnchorKey] = useState<string | null>(null);
  const [hintClusterCount, setHintClusterCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [lunaMood, setLunaMood] = useState<'idle' | 'cheer' | 'win'>('idle');
  const [ended, setEnded] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [newStarsAdded, setNewStarsAdded] = useState(0);
  const [artFailed, setArtFailed] = useState(false);
  const [boardGen, setBoardGen] = useState(0);

  const moodTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);
  const endedRef = useRef(false);
  const boardWrapRef = useRef<HTMLDivElement | null>(null);

  const boardFit = useBoardFit(
    boardWrapRef,
    stage.cols,
    stage.rows,
    24,
    26,
    640,
    view === 'PLAY'
  );

  const clearTimers = useCallback(() => {
    if (moodTimerRef.current !== null) {
      window.clearTimeout(moodTimerRef.current);
      moodTimerRef.current = null;
    }
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    if (endTimerRef.current !== null) {
      window.clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const totalColorPopStars = useMemo(
    () => Object.values(starsByStage).reduce((sum, s) => sum + (s || 0), 0),
    [starsByStage]
  );

  const showTempNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 1500);
  }, []);

  const startStage = useCallback(
    (target: ColorPopStageDef) => {
      clearTimers();
      endedRef.current = false;
      setStage(target);
      setBoard(createColorPopBoard(target));
      setBoardGen((g) => g + 1);
      setScore(0);
      setMovesLeft(target.moves);
      setHistory([]);
      setHoveredKeys(new Set());
      setHintKeys(new Set());
      setHintAnchorKey(null);
      setHintClusterCount(0);
      setNotice(null);
      setLunaMood('idle');
      setEnded(false);
      setShowEndModal(false);
      setStarsEarned(0);
      setNewStarsAdded(0);
      setView('PLAY');
    },
    [clearTimers]
  );

  const toKeySet = (coords: GridCoord[]): Set<string> =>
    new Set(coords.map((c) => `${c.row},${c.col}`));

  const finishStage = useCallback(
    (finalScore: number) => {
      if (endedRef.current) return;
      endedRef.current = true;
      const earned = getColorPopStarsForScore(stage, finalScore);
      setEnded(true);
      setStarsEarned(earned);
      if (earned > 0) {
        const added = onStageComplete(stage.id, earned, finalScore);
        setNewStarsAdded(added);
        setLunaMood('win');
        sound.playWin(earned);
        onCelebrationBurst('celebration');
      } else {
        setNewStarsAdded(0);
        setLunaMood('idle');
        sound.playBump();
      }
      endTimerRef.current = window.setTimeout(() => {
        setShowEndModal(true);
      }, 420);
    },
    [stage, onStageComplete, onCelebrationBurst]
  );

  const handleTilePress = useCallback(
    (row: number, col: number) => {
      if (endedRef.current || ended || movesLeft <= 0) return;
      const cell = board[row]?.[col];
      if (!cell) return;
      if (isFixedStone(cell)) {
        sound.unlock();
        sound.playBump();
        showTempNotice(t.colorPop.stoneTapNotice);
        return;
      }
      const cluster = findConnectedCluster(board, row, col);
      if (cluster.length < 2) {
        sound.unlock();
        sound.playBump();
        showTempNotice(t.colorPop.tapMoreNotice);
        return;
      }

      sound.unlock();
      setHintKeys(new Set());
      setHintAnchorKey(null);
      setHintClusterCount(0);
      setHoveredKeys(new Set());

      setHistory((prev) => [
        ...prev,
        { board: cloneBoard(board), score, movesLeft },
      ]);

      const { board: poppedBoard, poppedCount, scoreGain } = applyPopCluster(
        board,
        cluster
      );
      const nextScore = score + scoreGain;
      const nextMovesLeft = movesLeft - 1;

      sound.playPop(poppedCount);
      if (poppedCount >= 4) {
        onCelebrationBurst('sparkle');
        setLunaMood('cheer');
        showTempNotice(fmt(t.colorPop.greatPopNotice, { points: scoreGain }));
        if (moodTimerRef.current !== null) {
          window.clearTimeout(moodTimerRef.current);
        }
        moodTimerRef.current = window.setTimeout(() => setLunaMood('idle'), 820);
      }

      const postMove = resolveColorPopPostMove(poppedBoard, nextMovesLeft);
      if (postMove.shuffled) {
        sound.playShuffle();
        showTempNotice(t.colorPop.shuffledNotice);
      } else if (postMove.finishReason === 'BOARD_CLEARED') {
        showTempNotice(t.colorPop.boardClearedNotice);
      } else if (postMove.finishReason === 'NO_MOVES_LEFT') {
        showTempNotice(t.colorPop.noMoreMovesNotice);
      }

      setBoard(postMove.board);
      setScore(nextScore);
      setMovesLeft(nextMovesLeft);

      if (postMove.finished) {
        finishStage(nextScore);
      }
    },
    [ended, movesLeft, board, score, onCelebrationBurst, showTempNotice, finishStage, t.colorPop, fmt]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || ended || endedRef.current) return;
    sound.unlock();
    sound.playUndo();
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setBoard(last.board);
    setScore(last.score);
    setMovesLeft(last.movesLeft);
    setHintKeys(new Set());
    setHintAnchorKey(null);
    setHintClusterCount(0);
  }, [history, ended]);

  const handleHint = useCallback(() => {
    if (ended) return;
    const best = findLargestCluster(board);
    if (best.length < 2) return;
    sound.unlock();
    sound.playHint();
    setHoveredKeys(new Set());
    setHintKeys(toKeySet(best));
    setHintClusterCount(best.length);
    // Pick top-most (then left-most) cell in cluster for the floating pointer badge
    const anchor = [...best].sort((a, b) => a.row - b.row || a.col - b.col)[0];
    setHintAnchorKey(`${anchor.row},${anchor.col}`);
  }, [ended, board]);

  const handleRestart = useCallback(() => {
    sound.unlock();
    sound.playRestart();
    startStage(stage);
  }, [startStage, stage]);

  const maxPar = Math.max(1, stage.par3);
  const progressPct = Math.min(100, (score / maxPar) * 100);
  const star1Pct = (stage.targetScore / maxPar) * 100;
  const star2Pct = (stage.par2 / maxPar) * 100;
  const currentStars = getColorPopStarsForScore(stage, score);
  const worldNumber = Math.floor((stage.id - 1) / 6) + 1;
  const nextMilestoneText =
    currentStars >= 3
      ? t.colorPop.maxStarsStage
      : currentStars === 2
        ? fmt(t.colorPop.nextStarLabel, { star: 3, target: stage.par3 })
        : currentStars === 1
          ? fmt(t.colorPop.nextStarLabel, { star: 2, target: stage.par2 })
          : fmt(t.colorPop.nextStarLabel, { star: 1, target: stage.targetScore });
  const isLastStage = stage.id >= COLOR_POP_STAGES.length;
  const stageName = (s: ColorPopStageDef) => {
    if (t.colorPop.stages[s.id]) return t.colorPop.stages[s.id];
    const ch = Math.floor((s.id - 1) / 6);
    const step = (s.id - 1) % 6;
    return `${t.colorPop.chapters[ch] || s.name} ${ROMAN_STEPS[step]}`;
  };
  const hasActiveHint = hintKeys.size >= 2;
  const hintPoints = scoreForClusterSize(hintClusterCount);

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
            className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-3 font-display text-sm font-bold text-[#4c1d95] shadow-[0_3px_0_#a78bfa] whitespace-nowrap shrink-0"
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
              className="toy-btn flex h-11 items-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-3 font-display text-sm font-bold text-[#4c1d95] shadow-[0_3px_0_#a78bfa] whitespace-nowrap shrink-0 sm:px-3.5"
              aria-label={t.common.openStagesLabel}
            >
              <Grid3X3 className="h-4 w-4" />
              <span className="hidden sm:inline">{t.common.stages}</span>
            </button>
          )}
        </div>

        <div className="flex min-w-0 flex-col items-center text-center">
          <h1 className="max-w-full truncate font-display text-base font-bold leading-tight text-[#4c1d95] sm:text-xl">
            {view === 'PLAY'
              ? `${stage.id} · ${stageName(stage)}`
              : t.colorPop.title}
          </h1>
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#6d28d9] tabular-nums">
            {view === 'PLAY' ? (
              <>
                <span>{fmt(t.common.worldLabel, { world: worldNumber })}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {movesLeft} {t.common.movesLeft}
                </span>
              </>
            ) : (
              <>
                <span>{t.colorPop.withLuna}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
                  {`${totalColorPopStars}/${COLOR_POP_MAX_STARS}`}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 bg-white shadow-[0_3px_0_#a78bfa] ${
              musicMuted || muted
                ? 'border-[#e0dce8] text-[#837b94]'
                : 'border-[#ddd6fe] text-[#4c1d95]'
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
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#ddd6fe] bg-white text-[#4c1d95] shadow-[0_3px_0_#a78bfa]"
            aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {view === 'STAGES' && (
        <main className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          <section className="flex shrink-0 flex-col items-center gap-4 rounded-[32px] border-2 border-white/90 bg-white/85 p-4 shadow-[0_10px_24px_rgba(76,29,149,0.12)] sm:flex-row sm:p-5">
            <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-3xl border-3 border-[#c4b5fd] bg-[#f5f3ff] sm:h-28 sm:w-40">
              {!artFailed ? (
                <img
                  src={COLOR_POP_ART_URL}
                  alt="Luna"
                  referrerPolicy="no-referrer"
                  onError={() => setArtFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-2">
                  <PlayerSprite
                    character="luna"
                    facing="DOWN"
                    pushing={false}
                    celebrating={false}
                    outfit={outfit}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 rounded-2xl border-2 border-white bg-[#f5f3ff] p-0.5 shadow-sm">
                  <PlayerSprite
                    character="luna"
                    facing="DOWN"
                    pushing={false}
                    celebrating={false}
                    outfit={outfit}
                  />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#4c1d95]">
                    {t.colorPop.meadowTitle}
                  </h2>
                  <p className="text-xs font-extrabold text-[#6d28d9] sm:text-sm">
                    {t.colorPop.meadowSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4 pb-4">
            {Array.from({ length: Math.ceil(COLOR_POP_STAGES.length / 6) }).map(
              (_, chIdx) => {
                const chapterStages = COLOR_POP_STAGES.slice(
                  chIdx * 6,
                  chIdx * 6 + 6
                );
                const chapterStars = chapterStages.reduce(
                  (sum, s) => sum + (starsByStage[s.id] || 0),
                  0
                );
                const chapterTitle =
                  t.colorPop.chapters[chIdx] || `Chapter ${chIdx + 1}`;
                const sample = chapterStages[0];

                return (
                  <section
                    key={chIdx}
                    className="rounded-3xl border-2 border-white/85 bg-white/82 p-3.5 shadow-[0_8px_20px_rgba(76,29,149,0.1)] backdrop-blur-sm sm:p-5"
                  >
                    <div className="mb-3 flex items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#4c1d95]">
                          {chIdx + 1}. {chapterTitle}
                        </h3>
                        <p className="text-[11px] font-bold text-[#6d28d9] tabular-nums">
                          {sample.id}–{chapterStages[chapterStages.length - 1].id} · {sample.cols}×{sample.rows} · {sample.moves} {t.common.pops}
                          {sample.fixedCount > 0
                            ? ` · ${fmt(t.colorPop.stonesCount, { count: sample.fixedCount })}`
                            : ''}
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
                        const best = bestScoreByStage[s.id];
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              sound.unlock();
                              sound.playClick();
                              startStage(s);
                            }}
                            className="toy-btn flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#c4b5fd] bg-white p-2 text-center shadow-[0_4px_0_#a78bfa]"
                          >
                            <span className="font-display text-xl font-bold leading-none text-[#4c1d95] tabular-nums">
                              {s.id}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((idx) => (
                                <Star
                                  key={idx}
                                  className={`h-3.5 w-3.5 ${
                                    idx <= earned
                                      ? 'fill-[#fbbf24] text-[#b45309]'
                                      : 'fill-[#ede9fe] text-[#c4b5fd]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="max-w-full truncate text-[10px] font-extrabold text-[#6b5b8c] tabular-nums">
                              {best !== undefined ? `${best} ${t.common.pts}` : `${s.targetScore} ${t.common.pts}`}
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
            {/* Stage-scoped Progress Meter */}
            <div className="w-full max-w-[640px] shrink-0 rounded-2xl border-2 border-[#ddd6fe] bg-white/92 px-3 py-1.5 shadow-[0_4px_0_rgba(167,139,250,0.55)] sm:py-2">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs font-extrabold tabular-nums">
                <span className="flex items-center gap-1.5 text-[#4c1d95]">
                  <span>{t.colorPop.stageScoreLabel}:</span>
                  <span className="font-display text-base font-bold leading-none text-[#5b21b6]">
                    {score} {t.common.pts}
                  </span>
                </span>
                <span
                  className={`truncate text-[11px] sm:text-xs ${
                    currentStars >= 3 ? 'text-[#15803d]' : 'text-[#6d28d9]'
                  }`}
                >
                  {nextMilestoneText}
                </span>
              </div>

              <div className="relative h-4 w-full overflow-visible rounded-full border-2 border-[#c4b5fd] bg-[#ede9fe]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#22c55e] transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />

                {/* Proportional Star Milestone Ticks */}
                {[
                  { star: 1, pct: star1Pct, val: stage.targetScore },
                  { star: 2, pct: star2Pct, val: stage.par2 },
                  { star: 3, pct: 100, val: stage.par3 },
                ].map((m) => {
                  const reached = currentStars >= m.star;
                  return (
                    <div
                      key={m.star}
                      className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${m.pct}%` }}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-sm transition-transform ${
                          reached
                            ? 'scale-110 border-[#b45309] bg-[#facc15]'
                            : 'border-[#c4b5fd] bg-white'
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${
                            reached
                              ? 'fill-[#92400e] text-[#92400e]'
                              : 'fill-[#ede9fe] text-[#a78bfa]'
                          }`}
                        />
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="relative mt-1.5 h-3.5 w-full text-[10px] font-extrabold tabular-nums">
                <span
                  className={`absolute top-0 -translate-x-1/2 whitespace-nowrap ${
                    currentStars >= 1 ? 'text-[#15803d]' : 'text-[#6d28d9]'
                  }`}
                  style={{ left: `${star1Pct}%` }}
                >
                  {stage.targetScore}
                </span>
                <span
                  className={`absolute top-0 -translate-x-1/2 whitespace-nowrap ${
                    currentStars >= 2 ? 'text-[#15803d]' : 'text-[#6d28d9]'
                  }`}
                  style={{ left: `${star2Pct}%` }}
                >
                  {stage.par2}
                </span>
                <span
                  className={`absolute right-0 top-0 whitespace-nowrap ${
                    currentStars >= 3 ? 'text-[#15803d]' : 'text-[#6d28d9]'
                  }`}
                >
                  {stage.par3}
                </span>
              </div>
            </div>

            {/* Zero-scroll auto-fitted board container */}
            <div
              ref={boardWrapRef}
              className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden py-0.5"
            >
              <div
                className="grid max-h-full max-w-full shrink-0 rounded-[24px] border-3 border-[#c4b5fd] bg-[#f5f3ff]/92 p-2 shadow-[0_8px_0_#a78bfa,0_14px_24px_rgba(76,29,149,0.16)]"
                style={{
                  width: boardFit.width > 0 ? `${boardFit.width}px` : 'min(88vw, 380px)',
                  height: boardFit.height > 0 ? `${boardFit.height}px` : undefined,
                  aspectRatio: `${stage.cols} / ${stage.rows}`,
                  gridTemplateColumns: `repeat(${stage.cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${stage.rows}, minmax(0, 1fr))`,
                  gap:
                    stage.cols >= 8 || stage.rows >= 8
                      ? '2.5px'
                      : stage.cols >= 7 || stage.rows >= 7
                        ? '3px'
                        : '4px',
                }}
                onMouseLeave={() => setHoveredKeys(new Set())}
              >
                {board.map((rowArr, r) =>
                  rowArr.map((tile, c) => {
                    const key = `${r},${c}`;
                    if (!tile) {
                      return (
                        <div
                          key={`empty-${stage.id}-${boardGen}-${r}-${c}`}
                          className="h-full w-full rounded-lg bg-white/35"
                          aria-hidden="true"
                        />
                      );
                    }
                    if (isFixedStone(tile)) {
                      return (
                        <button
                          key={`${stage.id}-${boardGen}-${tile.id}`}
                          type="button"
                          onClick={() => handleTilePress(r, c)}
                          aria-label={t.colorPop.stoneAria}
                          className="relative h-full w-full cursor-default rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                        >
                          <ColorPopStoneSprite />
                        </button>
                      );
                    }
                    const isHighlighted = hoveredKeys.has(key);
                    const isHinted = hintKeys.has(key);
                    const isAnchor = hintAnchorKey === key;
                    const dimmed = hasActiveHint && !isHinted;

                    return (
                      <button
                        key={`${stage.id}-${boardGen}-${tile.id}`}
                        type="button"
                        onClick={() => handleTilePress(r, c)}
                        onMouseEnter={() => {
                          if (ended || isFixedStone(tile)) return;
                          const cluster = findConnectedCluster(board, r, c);
                          setHoveredKeys(
                            cluster.length >= 2 ? toKeySet(cluster) : new Set()
                          );
                        }}
                        aria-label={fmt(t.colorPop.blockAria, { color: tile.color })}
                        className={`toy-btn relative h-full w-full rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#f59e0b] ${
                          isHinted
                            ? 'z-20 animate-hint-pop-bounce ring-3 ring-[#facc15] ring-offset-1 ring-offset-[#4c1d95]/40'
                            : dimmed
                              ? 'opacity-35 grayscale-[0.25] scale-[0.93]'
                              : ''
                        }`}
                      >
                        <ColorPopTileSprite
                          color={tile.color}
                          highlighted={isHighlighted}
                          hinted={isHinted}
                        />
                        {isAnchor && (
                          <span
                            className="pointer-events-none absolute -top-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border-2 border-[#a16207] bg-[#fde047] px-1.5 py-0.5 font-display text-[10px] font-bold leading-none text-[#713f12] shadow-[0_3px_10px_rgba(113,63,18,0.45)] animate-bounce"
                            aria-hidden="true"
                          >
                            <Hand className="h-3 w-3 shrink-0" />
                            <span>×{hintClusterCount}</span>
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Reserved compact slot prevents layout shift/overflow when notices appear */}
            <div className="flex min-h-[24px] w-full max-w-[640px] shrink-0 items-center justify-center">
              {hasActiveHint && !ended ? (
                <p className="flex items-center gap-1.5 rounded-xl border-2 border-[#eab308] bg-[#fef08a] px-3 py-0.5 text-center text-xs font-extrabold text-[#713f12] shadow-sm">
                  <Lightbulb className="h-3.5 w-3.5 shrink-0 fill-[#fde047] text-[#a16207]" />
                  <span className="truncate">
                    {fmt(t.colorPop.hintTapPrompt, {
                      count: hintClusterCount,
                      points: hintPoints,
                    })}
                  </span>
                </p>
              ) : notice ? (
                <p className="truncate rounded-xl bg-[#fff7d6]/95 px-3 py-0.5 text-center text-xs font-extrabold text-[#854d0e] shadow-sm">
                  {notice}
                </p>
              ) : stage.fixedCount > 0 ? (
                <p className="text-[11px] font-extrabold text-[#5b4d78] tabular-nums">
                  {fmt(t.colorPop.stonesCount, { count: stage.fixedCount })}
                </p>
              ) : null}
            </div>
          </div>

          <aside className="flex w-full shrink-0 flex-col items-center gap-2 sm:landscape:w-48 sm:landscape:rounded-3xl sm:landscape:border-2 sm:landscape:border-white/85 sm:landscape:bg-white/85 sm:landscape:p-3 sm:landscape:shadow-[0_10px_24px_rgba(76,29,149,0.14)] lg:w-68 lg:rounded-[32px] lg:border-2 lg:border-white/85 lg:bg-white/85 lg:p-6 lg:shadow-[0_12px_28px_rgba(76,29,149,0.14)] lg:backdrop-blur-md">
            <div className="flex items-center gap-2.5 sm:landscape:flex-col sm:landscape:text-center lg:flex-col lg:text-center">
              <div className="h-11 w-11 shrink-0 rounded-2xl border-2 border-[#ddd6fe] bg-[#f5f3ff] p-0.5 shadow-sm sm:h-14 sm:w-14 sm:landscape:max-lg:h-14 sm:landscape:max-lg:w-14 lg:h-32 lg:w-32 lg:rounded-3xl">
                <PlayerSprite
                  character="luna"
                  facing="DOWN"
                  pushing={false}
                  celebrating={lunaMood === 'cheer' || lunaMood === 'win'}
                  outfit={outfit}
                />
              </div>
              <div className="text-left sm:landscape:text-center lg:text-center">
                <p className="font-display text-base font-bold leading-tight text-[#4c1d95] sm:text-lg lg:text-xl">
                  {lunaMood === 'win'
                    ? t.colorPop.sparkleWin
                    : lunaMood === 'cheer'
                      ? t.colorPop.bigCombo
                      : 'Luna'}
                </p>
                <p className="hidden font-display text-xl font-bold text-[#4c1d95] tabular-nums sm:landscape:block lg:block lg:text-2xl">
                  {score} {t.common.pts}
                </p>
                <p className="text-[11px] font-extrabold text-[#6d28d9] tabular-nums sm:text-xs">
                  {fmt(t.colorPop.movesHint, { moves: movesLeft })}
                </p>
              </div>
            </div>

            <div className="grid w-full max-w-[340px] grid-cols-3 gap-2 sm:landscape:max-lg:grid-cols-1">
              <button
                type="button"
                disabled={history.length === 0 || ended}
                onClick={handleUndo}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_4px_0_#a78bfa] disabled:opacity-45 lg:h-12"
              >
                <Undo2 className="h-4 w-4" />
                <span>{t.common.undo}</span>
              </button>
              <button
                type="button"
                disabled={ended}
                onClick={handleHint}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ca8a04] bg-[#fef08a] px-2 font-display text-sm font-bold text-[#713f12] shadow-[0_4px_0_#a16207] disabled:opacity-45 lg:h-12"
              >
                <Lightbulb className="h-4 w-4" />
                <span>{t.common.hint}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_4px_0_#a78bfa] lg:h-12"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.common.restart}</span>
              </button>
            </div>
          </aside>
        </main>
      )}

      {showEndModal && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={t.colorPop.stageSummaryAria}
        >
          <div className="animate-pop-in flex w-full max-w-sm flex-col items-center rounded-[32px] border-4 border-[#c4b5fd] bg-[#faf8ff] p-6 text-center shadow-[0_12px_0_#8b5cf6,0_24px_48px_rgba(25,15,40,0.3)]">
            <div className="h-20 w-20">
              <PlayerSprite
                character="luna"
                facing="DOWN"
                pushing={false}
                celebrating={starsEarned > 0}
                outfit={outfit}
              />
            </div>
            <p className="mt-1 text-xs font-extrabold text-[#6d28d9]">
              {stage.id} · {stageName(stage)}
            </p>
            <h2 className="mt-0.5 font-display text-3xl font-bold text-[#4c1d95]">
              {starsEarned === 3
                ? t.colorPop.rainbowMaster
                : starsEarned > 0
                  ? t.colorPop.awesomePops
                  : t.colorPop.soClose}
            </h2>
            <div className="my-3 flex items-end gap-2">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`${idx === 2 ? 'h-13 w-13 -translate-y-1' : 'h-10 w-10'} ${
                    idx <= starsEarned
                      ? 'fill-[#fbbf24] text-[#b45309]'
                      : 'fill-[#ede9fe] text-[#c4b5fd]'
                  }`}
                />
              ))}
            </div>
            {starsEarned > 0 ? (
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
            ) : (
              <p className="mb-2 text-sm font-extrabold text-[#6d28d9] tabular-nums">
                {fmt(t.colorPop.firstStarPrompt, { target: stage.targetScore })}
              </p>
            )}
            <p className="mb-4 text-sm font-extrabold text-[#6b5b8c] tabular-nums">
              {fmt(t.colorPop.finalScoreLine, {
                score,
                target: stage.targetScore,
              })}
            </p>

            {starsEarned > 0 && !isLastStage ? (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  startStage(COLOR_POP_STAGES[stage.id]);
                }}
                className="toy-btn flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-lg font-bold text-white shadow-[0_5px_0_#216b2d]"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>{t.common.nextStage}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRestart}
                className="toy-btn flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-lg font-bold text-white shadow-[0_5px_0_#216b2d]"
              >
                <RotateCcw className="h-5 w-5" />
                <span>{t.common.playAgain}</span>
              </button>
            )}
            <div
              className={`mt-3 grid w-full gap-2 ${
                starsEarned > 0 && !isLastStage ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {starsEarned > 0 && !isLastStage && (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_3px_0_#a78bfa] whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>{t.common.replay}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowEndModal(false);
                  setView('STAGES');
                }}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_3px_0_#a78bfa] whitespace-nowrap"
              >
                <Grid3X3 className="h-4 w-4 shrink-0" />
                <span>{t.common.stages}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  clearTimers();
                  setShowEndModal(false);
                  onBackToPortal();
                }}
                className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_3px_0_#a78bfa] whitespace-nowrap"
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
