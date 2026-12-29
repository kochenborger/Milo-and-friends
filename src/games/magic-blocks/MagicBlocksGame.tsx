import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid3X3,
  Home,
  Lightbulb,
  Music,
  Music2,
  RotateCcw,
  Star,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { useBoardFit } from '../../shared/hooks/useBoardFit';
import { sound } from '../../shared/sound';
import { MiloOutfit } from '../../shared/types';
import { CelebrationModal } from './CelebrationModal';
import { GameBoard } from './GameBoard';
import { getStarsForMoves, isBoxMatched, LEVELS, parseLevel, WORLDS } from './levels';
import { LevelSelect } from './LevelSelect';
import {
  findNextHintDirection,
  findWalkPath,
  getDeadlockedBoxIds,
  tryStepState,
} from './solver';
import { TitleScreen } from './TitleScreen';
import { BoxEntity, Direction, Pos, UndoSnapshot } from './types';

interface MagicBlocksGameProps {
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
  bestMovesByLevel: Record<number, number>;
  totalStars: number;
  outfit: MiloOutfit;
  muted: boolean;
  musicMuted: boolean;
  onLevelComplete: (levelId: number, starsEarned: number, moves: number) => number;
  onCelebrationBurst: (mode: 'sparkle' | 'celebration') => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onBackToPortal: () => void;
}

export const MagicBlocksGame: React.FC<MagicBlocksGameProps> = ({
  unlockedLevel,
  starsByLevel,
  bestMovesByLevel,
  totalStars,
  outfit,
  muted,
  musicMuted,
  onLevelComplete,
  onCelebrationBurst,
  onToggleMute,
  onToggleMusic,
  onBackToPortal,
}) => {
  const { t, fmt } = useI18n();
  const [view, setView] = useState<'TITLE' | 'LEVELS' | 'PLAY'>('TITLE');
  const [levelId, setLevelId] = useState<number>(() =>
    Math.min(unlockedLevel, LEVELS.length)
  );

  const level = useMemo(
    () => LEVELS.find((l) => l.id === levelId) || LEVELS[0],
    [levelId]
  );
  const parsed = useMemo(() => parseLevel(level), [level]);
  const theme = WORLDS[level.world];

  const [player, setPlayer] = useState<Pos>(parsed.playerStart);
  const [boxes, setBoxes] = useState<BoxEntity[]>(parsed.boxesStart);
  const [facing, setFacing] = useState<Direction>('RIGHT');
  const [moves, setMoves] = useState(0);
  const [pushes, setPushes] = useState(0);
  const [history, setHistory] = useState<UndoSnapshot[]>([]);
  const [won, setWon] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [bumping, setBumping] = useState(false);
  const [hintDir, setHintDir] = useState<Direction | null>(null);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [newStarsAdded, setNewStarsAdded] = useState(0);

  const walkQueueRef = useRef<Direction[]>([]);
  const walkTimerRef = useRef<number | null>(null);
  const pushTimerRef = useRef<number | null>(null);
  const bumpTimerRef = useRef<number | null>(null);
  const winTimerRef = useRef<number | null>(null);
  const boardWrapRef = useRef<HTMLDivElement | null>(null);

  // Reserve exact outer frame + border + inner padding chrome (38px H, 46px V incl. drop shadow)
  const boardFit = useBoardFit(
    boardWrapRef,
    parsed.width,
    parsed.height,
    38,
    46,
    680,
    view === 'PLAY'
  );

  const clearTimers = useCallback(() => {
    if (walkTimerRef.current !== null) {
      window.clearTimeout(walkTimerRef.current);
      walkTimerRef.current = null;
    }
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    if (bumpTimerRef.current !== null) {
      window.clearTimeout(bumpTimerRef.current);
      bumpTimerRef.current = null;
    }
    if (winTimerRef.current !== null) {
      window.clearTimeout(winTimerRef.current);
      winTimerRef.current = null;
    }
    walkQueueRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const loadLevel = useCallback(
    (nextId: number) => {
      clearTimers();
      const targetLevel = LEVELS.find((l) => l.id === nextId) || LEVELS[0];
      const targetParsed = parseLevel(targetLevel);
      setLevelId(targetLevel.id);
      setPlayer({ ...targetParsed.playerStart });
      setBoxes(targetParsed.boxesStart.map((b) => ({ ...b })));
      setFacing('RIGHT');
      setMoves(0);
      setPushes(0);
      setHistory([]);
      setWon(false);
      setShowWinModal(false);
      setPushing(false);
      setBumping(false);
      setHintDir(null);
      setHintMessage(null);
      setNewStarsAdded(0);
    },
    [clearTimers]
  );

  const targetsFilled = useMemo(
    () => boxes.filter((b) => isBoxMatched(parsed, b)).length,
    [boxes, parsed]
  );

  const deadlockedIds = useMemo(
    () => (won ? new Set<number>() : getDeadlockedBoxIds(parsed, boxes)),
    [parsed, boxes, won]
  );

  const attemptMove = useCallback(
    (dir: Direction): boolean => {
      if (won) return false;
      sound.unlock();

      setFacing(dir);
      setHintDir(null);
      setHintMessage(null);

      const step = tryStepState(parsed, player, boxes, dir);
      if (!step.moved) {
        sound.playBump();
        setBumping(true);
        if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
        bumpTimerRef.current = window.setTimeout(() => setBumping(false), 190);
        if (step.reason === 'LOCKED') {
          setHintMessage(t.magicBlocks.lockedBlockHint);
        }
        return false;
      }

      const nextBoxes = step.boxes;
      const nextPushes = step.pushed ? pushes + 1 : pushes;

      if (step.pushed) {
        setPushing(true);
        if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
        pushTimerRef.current = window.setTimeout(() => setPushing(false), 160);

        if (step.lockedNow) {
          sound.playTargetLock();
          onCelebrationBurst('sparkle');
        } else {
          sound.playPush();
        }
      } else {
        sound.playStep();
      }

      const nextMoves = moves + 1;
      setHistory((prev) => [
        ...prev,
        {
          player: { ...player },
          boxes: boxes.map((b) => ({ ...b })),
          moves,
          pushes,
          facing,
        },
      ]);
      setPlayer(step.player);
      setBoxes(nextBoxes);
      setMoves(nextMoves);
      setPushes(nextPushes);

      const allFilled = nextBoxes.every((b) => isBoxMatched(parsed, b));
      if (allFilled) {
        clearTimers();
        setWon(true);
        const starsEarned = getStarsForMoves(level, nextMoves);
        const added = onLevelComplete(level.id, starsEarned, nextMoves);
        setNewStarsAdded(added);
        sound.playWin(starsEarned);
        onCelebrationBurst('celebration');
        winTimerRef.current = window.setTimeout(() => {
          setShowWinModal(true);
        }, 560);
      }

      return true;
    },
    [won, player, parsed, boxes, pushes, moves, facing, level, clearTimers, onCelebrationBurst, onLevelComplete, t.magicBlocks.lockedBlockHint]
  );

  const attemptMoveRef = useRef(attemptMove);
  attemptMoveRef.current = attemptMove;

  const stopAutoWalk = useCallback(() => {
    if (walkTimerRef.current !== null) {
      window.clearTimeout(walkTimerRef.current);
      walkTimerRef.current = null;
    }
    walkQueueRef.current = [];
  }, []);

  const handleDirectMove = useCallback(
    (dir: Direction) => {
      stopAutoWalk();
      attemptMove(dir);
    },
    [stopAutoWalk, attemptMove]
  );

  const handleTileTap = useCallback(
    (tx: number, ty: number) => {
      if (won) return;
      stopAutoWalk();

      const dx = tx - player.x;
      const dy = ty - player.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) {
        if (dx === 1) attemptMove('RIGHT');
        else if (dx === -1) attemptMove('LEFT');
        else if (dy === 1) attemptMove('DOWN');
        else attemptMove('UP');
        return;
      }

      const path = findWalkPath(parsed, player, boxes, { x: tx, y: ty });
      if (!path || path.length === 0) return;

      walkQueueRef.current = path;
      const stepNext = () => {
        const nextDir = walkQueueRef.current.shift();
        if (!nextDir) {
          walkTimerRef.current = null;
          return;
        }
        const ok = attemptMoveRef.current(nextDir);
        if (ok && walkQueueRef.current.length > 0) {
          walkTimerRef.current = window.setTimeout(stepNext, 125);
        } else {
          walkQueueRef.current = [];
          walkTimerRef.current = null;
        }
      };
      stepNext();
    },
    [won, stopAutoWalk, player, parsed, boxes, attemptMove]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || won) return;
    stopAutoWalk();
    sound.unlock();
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setPlayer(last.player);
    setBoxes(last.boxes);
    setMoves(last.moves);
    setPushes(last.pushes);
    setFacing(last.facing);
    setHintDir(null);
    setHintMessage(null);
    sound.playUndo();
  }, [history, won, stopAutoWalk]);

  const handleRestart = useCallback(() => {
    sound.unlock();
    sound.playRestart();
    loadLevel(level.id);
  }, [loadLevel, level.id]);

  const handleHint = useCallback(() => {
    if (won) return;
    stopAutoWalk();
    sound.unlock();
    const dir = findNextHintDirection(parsed, player, boxes);
    if (dir) {
      sound.playHint();
      setHintDir(dir);
      setHintMessage(null);
    } else {
      sound.playBump();
      setHintDir(null);
      setHintMessage(t.magicBlocks.undoHint);
    }
  }, [won, stopAutoWalk, parsed, player, boxes, t.magicBlocks.undoHint]);

  useEffect(() => {
    if (view !== 'PLAY') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        handleDirectMove('UP');
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        handleDirectMove('DOWN');
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        handleDirectMove('LEFT');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        handleDirectMove('RIGHT');
      } else if (k === 'z' || k === 'backspace') {
        e.preventDefault();
        handleUndo();
      } else if (k === 'r') {
        e.preventDefault();
        handleRestart();
      } else if (k === 'h') {
        e.preventDefault();
        handleHint();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, handleDirectMove, handleUndo, handleRestart, handleHint]);

  const handleGoHome = useCallback(() => {
    sound.playClick();
    clearTimers();
    setShowWinModal(false);
    onBackToPortal();
  }, [clearTimers, onBackToPortal]);

  if (view === 'TITLE') {
    return (
      <TitleScreen
        totalStars={totalStars}
        unlockedLevel={unlockedLevel}
        muted={muted}
        musicMuted={musicMuted}
        onPlay={() => {
          sound.unlock();
          sound.playClick();
          loadLevel(Math.min(unlockedLevel, LEVELS.length));
          setView('PLAY');
        }}
        onOpenLevels={() => {
          sound.unlock();
          sound.playClick();
          setView('LEVELS');
        }}
        onBackToPortal={handleGoHome}
        onToggleMute={onToggleMute}
        onToggleMusic={onToggleMusic}
      />
    );
  }

  if (view === 'LEVELS') {
    return (
      <LevelSelect
        unlockedLevel={unlockedLevel}
        starsByLevel={starsByLevel}
        bestMovesByLevel={bestMovesByLevel}
        muted={muted}
        totalStars={totalStars}
        onSelectLevel={(id) => {
          sound.unlock();
          sound.playClick();
          loadLevel(id);
          setView('PLAY');
        }}
        onBack={() => {
          sound.playClick();
          setView('TITLE');
        }}
        onHome={handleGoHome}
        onToggleMute={onToggleMute}
      />
    );
  }

  const worldCopy = t.magicBlocks.worlds[level.world] || {
    name: theme.name,
    subtitle: theme.subtitle,
  };
  const currentStarsEarned = won ? getStarsForMoves(level, moves) : 0;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <header className="pt-safe flex shrink-0 items-center justify-between gap-2 border-b border-white/60 bg-white/80 px-3 py-2 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={handleGoHome}
            className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#d1e2c5] bg-white px-3 font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8] whitespace-nowrap shrink-0 sm:px-3.5"
            aria-label={t.common.goHomeLabel}
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.home}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              clearTimers();
              setView('LEVELS');
            }}
            className="toy-btn flex h-11 items-center gap-1.5 rounded-2xl border-2 border-[#d1e2c5] bg-white px-3 font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8] whitespace-nowrap shrink-0 sm:px-3.5 sm:text-base"
            aria-label={t.common.openLevelsLabel}
          >
            <Grid3X3 className="h-5 w-5" />
            <span className="hidden sm:inline">{t.common.levels}</span>
          </button>
        </div>

        <div className="flex min-w-0 flex-col items-center text-center">
          <h1 className="max-w-full truncate font-display text-base font-bold leading-tight text-[#254421] sm:text-xl">
            {fmt(t.magicBlocks.levelLabel, { id: level.id, name: level.name })}
          </h1>
          <div className="flex max-w-full items-center gap-1.5 truncate text-[11px] font-extrabold text-[#4a5d46] tabular-nums sm:gap-2 sm:text-xs">
            <span className="shrink-0">{fmt(t.common.worldLabel, { world: level.world + 1 })}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden truncate sm:inline">{worldCopy.name}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">
              {fmt(t.magicBlocks.starsProgress, {
                filled: targetsFilled,
                total: parsed.totalTargets,
              })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden items-center gap-1 text-sm font-extrabold text-[#6b4f12] tabular-nums md:flex">
            <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
            {moves} {t.common.moves}
          </span>
          <button
            type="button"
            onClick={onToggleMusic}
            className={`toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 bg-white shadow-[0_3px_0_#b6caa8] ${
              musicMuted || muted
                ? 'border-[#d6dce0] text-[#7c8c82]'
                : 'border-[#d1e2c5] text-[#2f4b2b]'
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
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
            aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-between gap-1.5 overflow-hidden px-3 pb-2 pt-1.5 sm:px-6 sm:landscape:flex-row sm:landscape:justify-center sm:landscape:gap-6 lg:flex-row lg:justify-center lg:gap-10">
        <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-hidden sm:landscape:h-full lg:h-full lg:max-w-[720px] lg:flex-none lg:justify-center">
          <div className="flex shrink-0 items-center gap-3 text-xs font-extrabold text-[#2e482b] tabular-nums sm:text-sm sm:landscape:hidden lg:hidden">
            <span>
              {moves} {t.common.moves}
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 text-[#785100]">
              <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
              {fmt(t.magicBlocks.goalShort, { par: level.par3 })}
            </span>
          </div>

          <div
            ref={boardWrapRef}
            className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
          >
            <GameBoard
              parsed={parsed}
              theme={theme}
              player={player}
              boxes={boxes}
              facing={facing}
              pushing={pushing}
              bumping={bumping}
              won={won}
              hintDir={hintDir}
              deadlockedIds={deadlockedIds}
              outfit={outfit}
              fitWidth={boardFit.width > 0 ? boardFit.width : undefined}
              fitHeight={boardFit.height > 0 ? boardFit.height : undefined}
              onSwipe={handleDirectMove}
              onTileTap={handleTileTap}
            />
          </div>

          <div className="flex min-h-[24px] shrink-0 items-center justify-center">
            {(deadlockedIds.size > 0 ||
              hintMessage ||
              (parsed.colorMatch && moves === 0)) &&
              !won && (
                <p className="rounded-xl bg-[#fff7d6]/95 px-3 py-0.5 text-center text-xs font-extrabold text-[#854d0e] shadow-sm">
                  {hintMessage ||
                    (deadlockedIds.size > 0
                      ? t.magicBlocks.stuckHint
                      : t.magicBlocks.colorMatchHint)}
                </p>
              )}
          </div>
        </div>

        <aside className="flex w-full shrink-0 flex-col items-center gap-2 sm:landscape:w-44 sm:landscape:rounded-3xl sm:landscape:border-2 sm:landscape:border-white/80 sm:landscape:bg-white/82 sm:landscape:p-3 sm:landscape:shadow-[0_10px_24px_rgba(32,58,36,0.14)] lg:w-72 lg:rounded-[32px] lg:border-2 lg:border-white/80 lg:bg-white/80 lg:p-6 lg:shadow-[0_12px_28px_rgba(32,58,36,0.14)] lg:backdrop-blur-md">
          <div className="hidden w-full flex-col items-center border-b border-[#dbe7d5] pb-3 text-center sm:landscape:flex lg:flex lg:pb-4">
            <span className="font-display text-2xl font-bold text-[#254421] tabular-nums lg:text-3xl">
              {moves} {t.common.moves}
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[11px] font-extrabold text-[#785100] tabular-nums lg:mt-1 lg:text-xs">
              <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
              {fmt(t.magicBlocks.parSummary, { par3: level.par3, par2: level.par2 })}
            </span>
          </div>

          <div className="grid w-full max-w-[340px] grid-cols-3 gap-2 sm:landscape:max-lg:grid-cols-1">
            <button
              type="button"
              disabled={history.length === 0 || won}
              onClick={handleUndo}
              className="toy-btn flex h-11 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#d4c8ae] bg-white px-2 font-display text-sm font-bold text-[#3f3728] shadow-[0_4px_0_#bfb08f] disabled:opacity-45 whitespace-nowrap lg:h-12"
            >
              <Undo2 className="h-4 w-4 shrink-0" />
              <span>{t.common.undo}</span>
            </button>

            <button
              type="button"
              disabled={won}
              onClick={handleHint}
              className="toy-btn flex h-11 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#ca8a04] bg-[#fef08a] px-2 font-display text-sm font-bold text-[#713f12] shadow-[0_4px_0_#a16207] disabled:opacity-45 whitespace-nowrap lg:h-12"
            >
              <Lightbulb className="h-4 w-4 shrink-0" />
              <span>{t.common.hint}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="toy-btn flex h-11 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#d4c8ae] bg-white px-2 font-display text-sm font-bold text-[#3f3728] shadow-[0_4px_0_#bfb08f] whitespace-nowrap lg:h-12"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>{t.common.restart}</span>
            </button>
          </div>
        </aside>
      </main>

      {showWinModal && (
        <CelebrationModal
          level={level}
          moves={moves}
          starsEarned={currentStarsEarned}
          newStarsAdded={newStarsAdded}
          isLastLevel={level.id >= LEVELS.length}
          onNext={() => {
            sound.playClick();
            loadLevel(level.id + 1);
          }}
          onReplay={() => {
            sound.playClick();
            loadLevel(level.id);
          }}
          onOpenLevels={() => {
            sound.playClick();
            clearTimers();
            setShowWinModal(false);
            setView('LEVELS');
          }}
          onHome={handleGoHome}
        />
      )}
    </div>
  );
};
