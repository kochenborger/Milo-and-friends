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
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { ColorPopTileSprite, PlayerSprite } from '../../shared/components/Sprites';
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
  hasValidMove,
  shuffleBoardPlayable,
} from './colorPopLogic';
import { ColorPopSnapshot, ColorPopStageDef, ColorPopTile } from './types';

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
  const [notice, setNotice] = useState<string | null>(null);
  const [lunaMood, setLunaMood] = useState<'idle' | 'cheer' | 'win'>('idle');
  const [ended, setEnded] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [newStarsAdded, setNewStarsAdded] = useState(0);
  const [artFailed, setArtFailed] = useState(false);

  const moodTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);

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
      setStage(target);
      setBoard(createColorPopBoard(target));
      setScore(0);
      setMovesLeft(target.moves);
      setHistory([]);
      setHoveredKeys(new Set());
      setHintKeys(new Set());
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
      if (ended || movesLeft <= 0) return;
      const cluster = findConnectedCluster(board, row, col);
      if (cluster.length < 2) {
        sound.unlock();
        sound.playBump();
        showTempNotice(t.colorPop.tapMoreNotice);
        return;
      }

      sound.unlock();
      setHintKeys(new Set());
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

      let finalBoard = poppedBoard;
      if (nextMovesLeft > 0 && !hasValidMove(poppedBoard)) {
        const shuffled = shuffleBoardPlayable(poppedBoard);
        if (hasValidMove(shuffled)) {
          finalBoard = shuffled;
          sound.playShuffle();
          showTempNotice(t.colorPop.shuffledNotice);
        } else {
          finalBoard = createColorPopBoard(stage);
          sound.playShuffle();
          showTempNotice(t.colorPop.freshBoardNotice);
        }
      }

      setBoard(finalBoard);
      setScore(nextScore);
      setMovesLeft(nextMovesLeft);

      if (nextMovesLeft === 0) {
        finishStage(nextScore);
      }
    },
    [ended, movesLeft, board, score, stage, onCelebrationBurst, showTempNotice, finishStage, t.colorPop, fmt]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || ended) return;
    sound.unlock();
    sound.playUndo();
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setBoard(last.board);
    setScore(last.score);
    setMovesLeft(last.movesLeft);
    setHintKeys(new Set());
  }, [history, ended]);

  const handleHint = useCallback(() => {
    if (ended) return;
    const best = findLargestCluster(board);
    if (best.length < 2) return;
    sound.unlock();
    sound.playHint();
    setHintKeys(toKeySet(best));
  }, [ended, board]);

  const handleRestart = useCallback(() => {
    sound.unlock();
    sound.playRestart();
    startStage(stage);
  }, [startStage, stage]);

  const progressPct = Math.min(100, Math.round((score / stage.par3) * 100));
  const currentStars = getColorPopStarsForScore(stage, score);
  const isLastStage = stage.id >= COLOR_POP_STAGES.length;
  const stageName = (s: ColorPopStageDef) => t.colorPop.stages[s.id] || s.name;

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
          <h1 className="max-w-full truncate font-display text-lg font-bold leading-tight text-[#4c1d95] sm:text-xl">
            {view === 'PLAY'
              ? `${stage.id} · ${stageName(stage)}`
              : t.colorPop.title}
          </h1>
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#6d28d9] tabular-nums">
            <span>{t.colorPop.withLuna}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
              {view === 'PLAY'
                ? fmt(t.colorPop.goalLabel, {
                    score,
                    target: stage.targetScore,
                  })
                : `${totalColorPopStars}/${COLOR_POP_MAX_STARS}`}
            </span>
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
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-4 overflow-y-auto px-4 py-4">
          <section className="flex flex-col items-center gap-4 rounded-[32px] border-2 border-white/90 bg-white/85 p-4 shadow-[0_10px_24px_rgba(76,29,149,0.12)] sm:flex-row sm:p-6">
            <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-3xl border-3 border-[#c4b5fd] bg-[#f5f3ff] sm:h-32 sm:w-44">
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {COLOR_POP_STAGES.map((s) => {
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
                  className="toy-btn flex flex-col items-center justify-between rounded-[26px] border-2 border-[#c4b5fd] bg-white/95 p-4 text-center shadow-[0_6px_0_#a78bfa]"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#6d28d9] tabular-nums">
                      {s.id} · {s.moves} {t.common.pops}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-[#4c1d95]">
                      {stageName(s)}
                    </h3>
                  </div>

                  <div className="my-2.5 flex items-center gap-1">
                    {[1, 2, 3].map((idx) => (
                      <Star
                        key={idx}
                        className={`h-6 w-6 ${
                          idx <= earned
                            ? 'fill-[#fbbf24] text-[#b45309]'
                            : 'fill-[#ede9fe] text-[#c4b5fd]'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-[11px] font-extrabold text-[#6b5b8c] tabular-nums">
                    {best !== undefined
                      ? fmt(t.colorPop.bestScore, { best, target: s.targetScore })
                      : fmt(t.colorPop.goalAndPar3, {
                          target: s.targetScore,
                          par3: s.par3,
                        })}
                  </p>
                </button>
              );
            })}
          </div>
        </main>
      )}

      {view === 'PLAY' && (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-between gap-2 overflow-hidden px-3 pb-3 pt-2 sm:px-6 lg:flex-row lg:justify-center lg:gap-10">
          <div className="flex w-full flex-1 flex-col items-center justify-center gap-2 lg:max-w-[540px] lg:flex-none">
            <div className="flex w-full max-w-[420px] flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#4c1d95] tabular-nums sm:text-sm">
                <span>
                  {t.common.score}: {score}
                </span>
                <span>
                  {movesLeft} {t.common.movesLeft}
                </span>
              </div>
              <div className="relative h-3.5 w-full overflow-hidden rounded-full border-2 border-[#c4b5fd] bg-white/90">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a855f7] to-[#4ade80] transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#6d28d9] tabular-nums">
                <span className={currentStars >= 1 ? 'text-[#15803d]' : ''}>
                  1★ {stage.targetScore}
                </span>
                <span className={currentStars >= 2 ? 'text-[#15803d]' : ''}>
                  2★ {stage.par2}
                </span>
                <span className={currentStars >= 3 ? 'text-[#15803d]' : ''}>
                  3★ {stage.par3}
                </span>
              </div>
            </div>

            <div
              className="grid w-full max-w-[420px] gap-1 rounded-[28px] border-3 border-[#c4b5fd] bg-[#f5f3ff]/92 p-2.5 shadow-[0_10px_0_#a78bfa,0_16px_30px_rgba(76,29,149,0.16)] sm:gap-1.5 sm:p-3.5"
              style={{
                gridTemplateColumns: `repeat(${stage.cols}, minmax(0, 1fr))`,
              }}
              onMouseLeave={() => setHoveredKeys(new Set())}
            >
              {board.map((rowArr, r) =>
                rowArr.map((tile, c) => {
                  const key = `${r},${c}`;
                  if (!tile) {
                    return (
                      <div
                        key={`empty-${r}-${c}`}
                        className="aspect-square w-full rounded-xl bg-white/35"
                        aria-hidden="true"
                      />
                    );
                  }
                  const isHighlighted = hoveredKeys.has(key);
                  const isHinted = hintKeys.has(key);

                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTilePress(r, c)}
                      onMouseEnter={() => {
                        if (ended) return;
                        const cluster = findConnectedCluster(board, r, c);
                        setHoveredKeys(
                          cluster.length >= 2 ? toKeySet(cluster) : new Set()
                        );
                      }}
                      aria-label={fmt(t.colorPop.blockAria, { color: tile.color })}
                      className="toy-btn aspect-square w-full min-h-[44px] rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#f59e0b]"
                    >
                      <ColorPopTileSprite
                        color={tile.color}
                        highlighted={isHighlighted}
                        hinted={isHinted}
                      />
                    </button>
                  );
                })
              )}
            </div>

            {notice && (
              <p className="rounded-xl bg-[#fff7d6]/95 px-3.5 py-1 text-center text-xs font-extrabold text-[#854d0e] shadow-sm">
                {notice}
              </p>
            )}
          </div>

          <aside className="flex w-full shrink-0 flex-col items-center gap-2.5 lg:w-68 lg:rounded-[32px] lg:border-2 lg:border-white/85 lg:bg-white/85 lg:p-6 lg:shadow-[0_12px_28px_rgba(76,29,149,0.14)] lg:backdrop-blur-md">
            <div className="flex items-center gap-3 lg:flex-col lg:text-center">
              <div className="h-16 w-16 shrink-0 rounded-2xl border-2 border-[#ddd6fe] bg-[#f5f3ff] p-0.5 shadow-sm lg:h-32 lg:w-32 lg:rounded-3xl">
                <PlayerSprite
                  character="luna"
                  facing="DOWN"
                  pushing={false}
                  celebrating={lunaMood === 'cheer' || lunaMood === 'win'}
                  outfit={outfit}
                />
              </div>
              <div className="text-left lg:text-center">
                <p className="font-display text-lg font-bold text-[#4c1d95] lg:text-xl">
                  {lunaMood === 'win'
                    ? t.colorPop.sparkleWin
                    : lunaMood === 'cheer'
                      ? t.colorPop.bigCombo
                      : 'Luna'}
                </p>
                <p className="hidden font-display text-2xl font-bold text-[#4c1d95] tabular-nums lg:block">
                  {score} {t.common.pts}
                </p>
                <p className="text-xs font-extrabold text-[#6d28d9] tabular-nums">
                  {fmt(t.colorPop.movesHint, { moves: movesLeft })}
                </p>
              </div>
            </div>

            <div className="grid w-full max-w-[340px] grid-cols-3 gap-2">
              <button
                type="button"
                disabled={history.length === 0 || ended}
                onClick={handleUndo}
                className="toy-btn flex h-12 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_4px_0_#a78bfa] disabled:opacity-45"
              >
                <Undo2 className="h-4 w-4" />
                <span>{t.common.undo}</span>
              </button>
              <button
                type="button"
                disabled={ended}
                onClick={handleHint}
                className="toy-btn flex h-12 items-center justify-center gap-1 rounded-2xl border-2 border-[#ca8a04] bg-[#fef08a] px-2 font-display text-sm font-bold text-[#713f12] shadow-[0_4px_0_#a16207] disabled:opacity-45"
              >
                <Lightbulb className="h-4 w-4" />
                <span>{t.common.hint}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="toy-btn flex h-12 items-center justify-center gap-1 rounded-2xl border-2 border-[#ddd6fe] bg-white px-2 font-display text-sm font-bold text-[#4c1d95] shadow-[0_4px_0_#a78bfa]"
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
