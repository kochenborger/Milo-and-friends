import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bomb,
  ChevronRight,
  Ghost,
  Grid2x2,
  Home,
  Music,
  Music2,
  Repeat2,
  RotateCcw,
  Shield,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { PlayerSprite } from '../../shared/components/Sprites';
import { useBoardFit } from '../../shared/hooks/useBoardFit';
import { sound } from '../../shared/sound';
import { MiloOutfit } from '../../shared/types';
import {
  createInitialGhosts,
  createStarRunMap,
  evaluateHazardHit,
  INVISIBILITY_DURATION_MS,
  STAR_RUN_MAX_STARS,
  STAR_RUN_STAGES,
  STAR_RUN_WORLDS,
  stepGhost,
  stepKoala,
} from './starRunLogic';
import {
  GridCoord,
  StarRunDir,
  StarRunEndReason,
  StarRunEntityState,
  StarRunGhost,
  StarRunMapData,
  StarRunStageDef,
  StarRunWorldTheme,
} from './types';
import { WorldHeaderBackdrop, WorldMapBackdrop } from './StarRunWorldArt';

interface StarRunGameProps {
  starsByStage: Record<number, number>;
  bestTimeByStage: Record<number, number>;
  outfit: MiloOutfit;
  muted: boolean;
  musicMuted: boolean;
  onStageComplete: (stageId: number, starsEarned: number, elapsedMs: number) => number;
  onCelebrationBurst: (mode: 'sparkle' | 'celebration') => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onBackToPortal: () => void;
}

type ViewMode = 'STAGES' | 'PLAY';

interface RenderSnapshot {
  koala: StarRunEntityState;
  ghosts: StarRunGhost[];
  stars: GridCoord[];
  powers: GridCoord[];
  bombs: GridCoord[];
  invisibleMs: number;
  endReason: StarRunEndReason;
  addedStars: number;
  elapsedMs: number;
}

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Renders world-themed decorative wall tiles matching each of the 20 worlds!
 */
const ThemedWallTile: React.FC<{
  world: StarRunWorldTheme;
  x: number;
  y: number;
  size: number;
  seed: number;
}> = ({ world, x, y, size, seed }) => {
  const rx = size * 0.22;
  const inset = size * 0.05;
  const w = size - inset * 2;
  const h = size - inset * 2;
  const deco = seed % 3 === 0;
  const alt = seed % 4 === 1;

  return (
    <g>
      <rect
        x={x + inset}
        y={y + inset + size * 0.08}
        width={w}
        height={h - size * 0.06}
        rx={rx}
        fill={world.wallSide}
        stroke={world.wallBorder}
        strokeWidth={Math.max(1, size * 0.04)}
      />
      <rect
        x={x + inset}
        y={y + inset}
        width={w}
        height={h - size * 0.14}
        rx={rx}
        fill={world.wallTop}
        stroke={world.wallBorder}
        strokeWidth={Math.max(1, size * 0.04)}
      />
      {/* Soft top sheen */}
      <rect
        x={x + inset + size * 0.12}
        y={y + inset + size * 0.1}
        width={w * 0.42}
        height={size * 0.1}
        rx={size * 0.05}
        fill="#ffffff"
        opacity={0.32}
      />

      {/* World-specific tiny storybook motifs */}
      {deco && world.themeKey === 'forest' && (
        <circle cx={x + size * 0.68} cy={y + size * 0.44} r={size * 0.1} fill="#fef08a" />
      )}
      {deco && world.themeKey === 'beach' && (
        <path
          d={`M${x + size * 0.26} ${y + size * 0.5} Q${x + size * 0.5} ${y + size * 0.34} ${x + size * 0.74} ${y + size * 0.5}`}
          fill="none"
          stroke="#e0f2fe"
          strokeWidth={size * 0.07}
          strokeLinecap="round"
        />
      )}
      {world.themeKey === 'city' && (
        <g fill="#fef08a" opacity={alt ? 0.85 : 0.45}>
          <rect x={x + size * 0.26} y={y + size * 0.28} width={size * 0.16} height={size * 0.18} rx={2} />
          <rect x={x + size * 0.58} y={y + size * 0.28} width={size * 0.16} height={size * 0.18} rx={2} />
        </g>
      )}
      {deco && world.themeKey === 'space' && (
        <circle cx={x + size * 0.65} cy={y + size * 0.42} r={size * 0.08} fill="#fde047" />
      )}
      {world.themeKey === 'rainbow' && (
        <rect
          x={x + inset + size * 0.08}
          y={y + size * 0.42}
          width={w - size * 0.16}
          height={size * 0.11}
          rx={size * 0.05}
          fill={seed % 2 === 0 ? '#fde047' : '#38bdf8'}
          opacity={0.75}
        />
      )}
      {world.themeKey === 'train' && (
        <path
          d={`M${x + size * 0.22} ${y + size * 0.32} H${x + size * 0.78} M${x + size * 0.22} ${y + size * 0.56} H${x + size * 0.78}`}
          stroke="#94a3b8"
          strokeWidth={size * 0.06}
          strokeLinecap="round"
        />
      )}
      {world.themeKey === 'chocolate' && (
        <rect
          x={x + size * 0.22}
          y={y + size * 0.24}
          width={size * 0.56}
          height={size * 0.42}
          rx={size * 0.08}
          fill="none"
          stroke="#5c2808"
          strokeWidth={size * 0.05}
          opacity={0.5}
        />
      )}
      {deco && world.themeKey === 'flowers' && (
        <g transform={`translate(${x + size * 0.55} ${y + size * 0.44})`}>
          <circle cx={0} cy={0} r={size * 0.13} fill="#fff1f2" />
          <circle cx={0} cy={0} r={size * 0.06} fill="#facc15" />
        </g>
      )}
      {deco && world.themeKey === 'volcano' && (
        <path
          d={`M${x + size * 0.26} ${y + size * 0.58} L${x + size * 0.48} ${y + size * 0.34} L${x + size * 0.72} ${y + size * 0.52}`}
          fill="none"
          stroke="#fde047"
          strokeWidth={size * 0.06}
          strokeLinecap="round"
        />
      )}
      {deco && world.themeKey === 'ice' && (
        <path
          d={`M${x + size * 0.5} ${y + size * 0.24} V${y + size * 0.62} M${x + size * 0.32} ${y + size * 0.43} H${x + size * 0.68}`}
          stroke="#ffffff"
          strokeWidth={size * 0.06}
          strokeLinecap="round"
          opacity={0.85}
        />
      )}
      {world.themeKey === 'candyland' && (
        <path
          d={`M${x + size * 0.2} ${y + size * 0.64} L${x + size * 0.58} ${y + size * 0.2}`}
          stroke="#ffffff"
          strokeWidth={size * 0.1}
          strokeLinecap="round"
          opacity={0.65}
        />
      )}
      {deco && world.themeKey === 'castle' && (
        <rect
          x={x + size * 0.38}
          y={y + size * 0.28}
          width={size * 0.24}
          height={size * 0.28}
          rx={size * 0.12}
          fill="#fde047"
          stroke="#2e1065"
          strokeWidth={size * 0.04}
        />
      )}
      {deco && world.themeKey === 'treasure' && (
        <circle cx={x + size * 0.52} cy={y + size * 0.44} r={size * 0.11} fill="#fef08a" stroke="#a16207" strokeWidth={size * 0.04} />
      )}
      {deco && world.themeKey === 'farm' && (
        <path
          d={`M${x + size * 0.24} ${y + size * 0.28} L${x + size * 0.76} ${y + size * 0.58} M${x + size * 0.76} ${y + size * 0.28} L${x + size * 0.24} ${y + size * 0.58}`}
          stroke="#fee2e2"
          strokeWidth={size * 0.06}
          strokeLinecap="round"
          opacity={0.85}
        />
      )}
      {deco && world.themeKey === 'stars' && (
        <path
          d={`M${x + size * 0.5} ${y + size * 0.22} L${x + size * 0.57} ${y + size * 0.38} L${x + size * 0.74} ${y + size * 0.4} L${x + size * 0.61} ${y + size * 0.5} L${x + size * 0.65} ${y + size * 0.66} L${x + size * 0.5} ${y + size * 0.57} L${x + size * 0.35} ${y + size * 0.66} L${x + size * 0.39} ${y + size * 0.5} L${x + size * 0.26} ${y + size * 0.4} L${x + size * 0.43} ${y + size * 0.38} Z`}
          fill="#fef9c3"
        />
      )}
    </g>
  );
};

export const StarRunGame: React.FC<StarRunGameProps> = ({
  starsByStage,
  bestTimeByStage,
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
  const [view, setView] = useState<ViewMode>('STAGES');
  const [stageIdx, setStageIdx] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const boardWrapRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const stage: StarRunStageDef = STAR_RUN_STAGES[stageIdx] || STAR_RUN_STAGES[0];
  const worldTheme = STAR_RUN_WORLDS[stage.world];

  const mapData: StarRunMapData = useMemo(
    () => createStarRunMap(stage),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stage, runKey]
  );

  const totalStarsEarned = useMemo(
    () => Object.values(starsByStage).reduce((acc, s) => acc + (s || 0), 0),
    [starsByStage]
  );

  // Measure available play container so board NEVER overflows or scrolls!
  const fit = useBoardFit(
    boardWrapRef,
    mapData.cols,
    mapData.rows,
    10,
    10,
    780,
    view === 'PLAY'
  );
  const cellSize = fit.width > 0 ? fit.width / mapData.cols : 34;
  const isDarkTheme =
    worldTheme.themeKey === 'space' ||
    worldTheme.themeKey === 'stars' ||
    worldTheme.themeKey === 'volcano';

  // Memoize static maze floor/walls/tunnel markers so the 60fps game loop never re-renders them!
  const staticMazeLayer = useMemo(() => {
    if (fit.width <= 0 || fit.height <= 0) return null;
    return (
      <>
        {Array.from({ length: mapData.rows }).map((_, r) =>
          Array.from({ length: mapData.cols }).map((__, c) => {
            const isWall = mapData.walls[r][c];
            const x = c * cellSize;
            const y = r * cellSize;
            return (
              <React.Fragment key={`${c}-${r}`}>
                {!isWall && (
                  <rect
                    x={x}
                    y={y}
                    width={cellSize + 0.5}
                    height={cellSize + 0.5}
                    fill={(r + c) % 2 === 0 ? worldTheme.floorTileA : worldTheme.floorTileB}
                    fillOpacity={
                      isDarkTheme
                        ? (r + c) % 2 === 0
                          ? 0.28
                          : 0.42
                        : (r + c) % 2 === 0
                          ? 0.34
                          : 0.48
                    }
                  />
                )}
                {isWall && (
                  <ThemedWallTile
                    world={worldTheme}
                    x={x}
                    y={y}
                    size={cellSize}
                    seed={r * 31 + c * 17 + stage.world * 7}
                  />
                )}
              </React.Fragment>
            );
          })
        )}

        {/* Open Wrap-Around Tunnel Portal Arrows (W6–W20) */}
        {mapData.tunnelRows.map((tr) => (
          <g key={tr}>
            <rect
              x={0}
              y={tr * cellSize + cellSize * 0.08}
              width={cellSize * 0.24}
              height={cellSize * 0.84}
              rx={cellSize * 0.08}
              fill={worldTheme.tunnelColor}
              opacity={0.75}
            />
            <rect
              x={fit.width - cellSize * 0.24}
              y={tr * cellSize + cellSize * 0.08}
              width={cellSize * 0.24}
              height={cellSize * 0.84}
              rx={cellSize * 0.08}
              fill={worldTheme.tunnelColor}
              opacity={0.75}
            />
          </g>
        ))}
      </>
    );
  }, [mapData, worldTheme, stage.world, fit.width, fit.height, cellSize, isDarkTheme]);

  // Live simulation state kept inside refs for crisp 60fps animation
  const simRef = useRef<{
    koala: StarRunEntityState;
    ghosts: StarRunGhost[];
    stars: GridCoord[];
    powers: GridCoord[];
    bombs: GridCoord[];
    invisibleMs: number;
    endReason: StarRunEndReason;
    elapsedMs: number;
    addedStars: number;
    rng: () => number;
    reportedWin: boolean;
  }>({
    koala: { x: 7, y: 9, dir: 'RIGHT', queuedDir: 'RIGHT', moving: true, runPhase: 0 },
    ghosts: [],
    stars: [],
    powers: [],
    bombs: [],
    invisibleMs: 0,
    endReason: null,
    elapsedMs: 0,
    addedStars: 0,
    rng: makeSeededRng(1),
    reportedWin: false,
  });

  const [snap, setSnap] = useState<RenderSnapshot>(() => ({
    koala: { x: mapData.koalaSpawn.x, y: mapData.koalaSpawn.y, dir: 'RIGHT', queuedDir: 'RIGHT', moving: true, runPhase: 0 },
    ghosts: createInitialGhosts(mapData),
    stars: mapData.stars.map((s) => ({ ...s })),
    powers: mapData.powers.map((p) => ({ ...p })),
    bombs: mapData.bombs.map((b) => ({ ...b })),
    invisibleMs: 0,
    endReason: null,
    addedStars: 0,
    elapsedMs: 0,
  }));

  // Reset simulation whenever entering PLAY or changing map / restarting
  useEffect(() => {
    const initialKoala: StarRunEntityState = {
      x: mapData.koalaSpawn.x,
      y: mapData.koalaSpawn.y,
      dir: 'RIGHT',
      queuedDir: 'RIGHT',
      moving: true,
      runPhase: 0,
    };
    const initialGhosts = createInitialGhosts(mapData);
    const stars = mapData.stars.map((s) => ({ ...s }));
    const powers = mapData.powers.map((p) => ({ ...p }));
    const bombs = mapData.bombs.map((b) => ({ ...b }));

    simRef.current = {
      koala: initialKoala,
      ghosts: initialGhosts,
      stars,
      powers,
      bombs,
      invisibleMs: 0,
      endReason: null,
      elapsedMs: 0,
      addedStars: 0,
      rng: makeSeededRng(stage.id * 101 + runKey * 37 + 19),
      reportedWin: false,
    };

    setSnap({
      koala: { ...initialKoala },
      ghosts: initialGhosts.map((g) => ({ ...g })),
      stars,
      powers,
      bombs,
      invisibleMs: 0,
      endReason: null,
      addedStars: 0,
      elapsedMs: 0,
    });
  }, [mapData, stage.id, runKey]);

  const queueDirection = useCallback((dir: StarRunDir) => {
    sound.unlock();
    simRef.current.koala.queuedDir = dir;
  }, []);

  // Keyboard controls (Arrows / WASD)
  useEffect(() => {
    if (view !== 'PLAY') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        queueDirection('UP');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        queueDirection('DOWN');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        queueDirection('LEFT');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        queueDirection('RIGHT');
      } else if (e.key === 'r' || e.key === 'R') {
        setRunKey((k) => k + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, queueDirection]);

  // Main continuous 60fps requestAnimationFrame simulation loop
  useEffect(() => {
    if (view !== 'PLAY') return;
    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const sim = simRef.current;

      if (!sim.endReason) {
        sim.elapsedMs += dt * 1000;
        if (sim.invisibleMs > 0) {
          sim.invisibleMs = Math.max(0, sim.invisibleMs - dt * 1000);
        }

        // Move Koko continuously (stops only at walls)
        sim.koala = stepKoala(mapData, sim.koala, dt);

        // Move ghosts continuously (choose new path at walls/intersections)
        sim.ghosts = sim.ghosts.map((g) =>
          stepGhost(mapData, g, { x: sim.koala.x, y: sim.koala.y }, dt, sim.rng)
        );

        // Collect stars
        const remainingStars: GridCoord[] = [];
        let pickedStar = false;
        for (const st of sim.stars) {
          if (Math.hypot(sim.koala.x - st.x, sim.koala.y - st.y) < 0.56) {
            pickedStar = true;
          } else {
            remainingStars.push(st);
          }
        }
        if (pickedStar) {
          sim.stars = remainingStars;
          sound.playStarPickup();
        }

        // Collect invisibility power-ups (10 seconds duration!)
        const remainingPowers: GridCoord[] = [];
        let pickedPower = false;
        for (const pw of sim.powers) {
          if (Math.hypot(sim.koala.x - pw.x, sim.koala.y - pw.y) < 0.58) {
            pickedPower = true;
          } else {
            remainingPowers.push(pw);
          }
        }
        if (pickedPower) {
          sim.powers = remainingPowers;
          sim.invisibleMs = INVISIBILITY_DURATION_MS;
          sound.playPowerUp();
          onCelebrationBurst('sparkle');
        }

        // Check win first (all stars collected!)
        if (sim.stars.length === 0 && !sim.reportedWin) {
          sim.reportedWin = true;
          sim.endReason = 'WIN';
          const delta = onStageComplete(stage.id, 1, Math.round(sim.elapsedMs));
          sim.addedStars = delta;
          sound.playWin(3);
          onCelebrationBurst('celebration');
        } else {
          // Check ghost/bomb collisions (bypassed safely while invisible!)
          const hit = evaluateHazardHit(
            sim.koala,
            sim.ghosts,
            sim.bombs,
            sim.invisibleMs
          );
          if (hit) {
            sim.endReason = hit;
            sound.playGameOver();
          }
        }

        setSnap({
          koala: { ...sim.koala },
          ghosts: sim.ghosts.map((g) => ({ ...g })),
          stars: sim.stars,
          powers: sim.powers,
          bombs: sim.bombs,
          invisibleMs: sim.invisibleMs,
          endReason: sim.endReason,
          addedStars: sim.addedStars,
          elapsedMs: sim.elapsedMs,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [view, mapData, stage.id, onStageComplete, onCelebrationBurst]);

  const handleStartStage = (index: number) => {
    sound.unlock();
    sound.playClick();
    setStageIdx(index);
    setRunKey((k) => k + 1);
    setView('PLAY');
  };

  const handleRestart = () => {
    sound.unlock();
    sound.playRestart();
    setRunKey((k) => k + 1);
  };

  const handleNextStage = () => {
    if (stageIdx < STAR_RUN_STAGES.length - 1) {
      handleStartStage(stageIdx + 1);
    } else {
      setView('STAGES');
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const threshold = 18;
    if (Math.hypot(dx, dy) < threshold) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      queueDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  const totalStarsOnMap = mapData.stars.length;
  const collectedStars = totalStarsOnMap - snap.stars.length;
  const invisPct = Math.min(100, (snap.invisibleMs / INVISIBILITY_DURATION_MS) * 100);
  const isInvisible = snap.invisibleMs > 0;
  const worldName = t.starRun.worlds[stage.world] || `World ${stage.world + 1}`;

  /* ==================== STAGE SELECT VIEW ==================== */
  if (view === 'STAGES') {
    return (
      <div className="relative flex h-full w-full flex-col">
        <header className="pt-safe z-20 flex w-full shrink-0 items-center justify-between gap-2 border-b border-white/60 bg-white/82 px-3 py-2 backdrop-blur-md sm:px-4">
          <button
            type="button"
            onClick={onBackToPortal}
            className="toy-btn flex h-10 items-center gap-1.5 rounded-2xl border-2 border-[#d1e2c5] bg-white px-3 font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
            aria-label={t.common.goHomeLabel}
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.home}</span>
          </button>

          <div className="min-w-0 text-center">
            <h1 className="truncate font-display text-lg font-bold text-[#14532d] sm:text-xl">
              {t.starRun.title}
            </h1>
            <p className="hidden text-[11px] font-extrabold text-[#4d6b47] sm:block">
              {t.starRun.withKoko}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex h-10 items-center gap-1 rounded-2xl border-2 border-[#facc15] bg-[#fffbe0] px-2.5 text-sm font-extrabold text-[#784900] shadow-[0_3px_0_#d4a017] tabular-nums">
              <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
              <span>
                {totalStarsEarned}/{STAR_RUN_MAX_STARS}
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              className="toy-btn flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
              aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 pb-4">
            {STAR_RUN_WORLDS.map((w) => {
              const worldStages = STAR_RUN_STAGES.filter((s) => s.world === w.id);
              const sample = worldStages[0];
              const wStars = worldStages.reduce(
                (acc, s) => acc + (starsByStage[s.id] || 0),
                0
              );
              return (
                <section
                  key={w.id}
                  className="overflow-hidden rounded-3xl border-2 border-white/90 bg-white/92 shadow-[0_6px_16px_rgba(32,68,46,0.12)]"
                >
                  <div className="relative flex flex-wrap items-center justify-between gap-2 overflow-hidden px-4 py-3 text-white">
                    <WorldHeaderBackdrop world={w} />
                    <div className="relative z-10 flex min-w-0 items-center gap-2">
                      <span className="font-display text-base font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] sm:text-lg">
                        {fmt(t.common.worldLabel, { world: w.worldNumber })} ·{' '}
                        {t.starRun.worlds[w.id]}
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-wrap items-center gap-2 text-xs font-extrabold drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Ghost className="h-3.5 w-3.5" />
                        {sample.ghostCount}
                      </span>
                      {sample.hasTunnels && (
                        <span className="inline-flex items-center gap-1">
                          <Repeat2 className="h-3.5 w-3.5" />
                          {t.starRun.tunnelBadge}
                        </span>
                      )}
                      {sample.powerCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Shield className="h-3.5 w-3.5" />
                          {sample.powerCount}
                        </span>
                      )}
                      {sample.bombCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Bomb className="h-3.5 w-3.5" />
                          {sample.bombCount}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fef08a]" />
                        {wStars}/6
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-6">
                    {worldStages.map((st) => {
                      const earned = (starsByStage[st.id] || 0) > 0;
                      const best = bestTimeByStage[st.id];
                      const globalIndex = st.id - 1;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleStartStage(globalIndex)}
                          className={`toy-btn flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2.5 text-center ${
                            earned
                              ? 'border-[#eab308] bg-[#fef9c3] text-[#713f12] shadow-[0_3px_0_#ca8a04]'
                              : 'border-[#d6e4cc] bg-[#f8fcf5] text-[#2d4a28] shadow-[0_3px_0_#bdd1b1] hover:bg-[#eef9e8]'
                          }`}
                        >
                          <span className="font-display text-base font-bold leading-none tabular-nums">
                            {fmt(t.starRun.mapShort, { map: st.mapInWorld })}
                          </span>
                          <Star
                            className={`h-4 w-4 ${
                              earned
                                ? 'fill-[#fbbf24] text-[#b45309]'
                                : 'fill-transparent text-[#a3b39c]'
                            }`}
                          />
                          {best !== undefined && (
                            <span className="text-[10px] font-bold opacity-75 tabular-nums">
                              {(best / 1000).toFixed(0)}s
                            </span>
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
  }

  /* ==================== ACTIVE PLAY VIEW (ZERO SCROLL) ==================== */
  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${worldTheme.bgTop} 0%, ${worldTheme.bgBot} 100%)`,
      }}
    >
      {/* Ambient blurred themed backdrop around the play arena */}
      <WorldMapBackdrop world={worldTheme} mapInWorld={stage.mapInWorld} ambient />
      {/* Compact Header HUD */}
      <header className="pt-safe z-20 flex w-full shrink-0 items-center justify-between gap-1.5 border-b border-black/10 bg-white/85 px-2.5 py-1.5 backdrop-blur-md sm:gap-2 sm:px-4 sm:py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setView('STAGES');
            }}
            className="toy-btn flex h-9 items-center gap-1 rounded-xl border-2 border-[#d1e2c5] bg-white px-2.5 font-display text-xs font-bold text-[#2f4b2b] shadow-[0_2px_0_#b6caa8] sm:h-10 sm:text-sm"
            aria-label={t.common.openStagesLabel}
          >
            <Grid2x2 className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.stages}</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="toy-btn flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] shadow-[0_2px_0_#ea580c] sm:h-10 sm:w-10"
            aria-label={t.common.restart}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="min-w-0 text-center">
          <p className="truncate font-display text-xs font-bold text-[#1f3b1b] sm:text-sm">
            {fmt(t.common.worldLabel, { world: worldTheme.worldNumber })} · {worldName}
          </p>
          <div className="flex items-center justify-center gap-2.5 text-[11px] font-extrabold text-[#475569] tabular-nums sm:text-xs">
            <span>{fmt(t.starRun.mapShort, { map: stage.mapInWorld })}</span>
            <span className="inline-flex items-center gap-0.5 text-[#b45309]">
              <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#b45309]" />
              {collectedStars}/{totalStarsOnMap}
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Ghost className="h-3.5 w-3.5" />
              {snap.ghosts.length}
            </span>
            {snap.bombs.length > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[#b91c1c]">
                <Bomb className="h-3.5 w-3.5" />
                {snap.bombs.length}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMusic}
            className="toy-btn hidden h-10 w-10 items-center justify-center rounded-xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_2px_0_#b6caa8] sm:flex"
            aria-label={musicMuted ? t.common.musicPlay : t.common.musicPause}
          >
            {musicMuted || muted ? <Music2 className="h-4 w-4 opacity-50" /> : <Music className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="toy-btn flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#d1e2c5] bg-white text-[#2f4b2b] shadow-[0_2px_0_#b6caa8] sm:h-10 sm:w-10"
            aria-label={muted ? t.common.soundUnmute : t.common.soundMute}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Invisibility Power-Up Active Countdown Bar (strictly shown while active!) */}
      {isInvisible && (
        <div className="relative z-10 shrink-0 bg-[#312e81]/90 px-3 py-1">
          <div className="mx-auto flex max-w-md items-center gap-2 text-xs font-extrabold text-[#fef08a] tabular-nums">
            <Shield className="h-4 w-4 shrink-0 text-[#38bdf8]" />
            <span>{fmt(t.starRun.invisibleTimer, { seconds: Math.ceil(snap.invisibleMs / 1000) })}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#c084fc]"
                style={{ width: `${invisPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Zero-Scroll Arena + Responsive Thumb Controls */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-2 overflow-hidden px-2 py-1.5 sm:landscape:flex-row sm:landscape:gap-4 sm:landscape:px-4">
        <div
          ref={boardWrapRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden touch-none select-none"
        >
          {fit.width > 0 && fit.height > 0 && (
            <div
              className="relative overflow-hidden rounded-2xl border-4 shadow-[0_8px_24px_rgba(15,23,42,0.24)]"
              style={{
                width: fit.width,
                height: fit.height,
                borderColor: worldTheme.wallBorder,
                backgroundColor: worldTheme.floorTileA,
              }}
              role="application"
              aria-label={t.starRun.boardAria}
            >
              {/* Per-map creative illustrated backdrop behind translucent floor tiles */}
              <WorldMapBackdrop world={worldTheme} mapInWorld={stage.mapInWorld} />

              {/* Static Maze Tiles & Walls SVG */}
              <svg
                width={fit.width}
                height={fit.height}
                viewBox={`0 0 ${fit.width} ${fit.height}`}
                className="relative z-10 block h-full w-full"
              >
                {staticMazeLayer}

                {/* Collectible Golden Stars */}
                {snap.stars.map((st) => {
                  const cx = (st.x + 0.5) * cellSize;
                  const cy = (st.y + 0.5) * cellSize;
                  const r = cellSize * 0.23;
                  return (
                    <g key={`star-${st.x}-${st.y}`} transform={`translate(${cx} ${cy})`}>
                      <path
                        d={`M0 ${-r} L${r * 0.3} ${-r * 0.32} L${r} ${-r * 0.22} L${r * 0.45} ${r * 0.24} L${r * 0.62} ${r * 0.9} L0 ${r * 0.55} L${-r * 0.62} ${r * 0.9} L${-r * 0.45} ${r * 0.24} L${-r} ${-r * 0.22} L${-r * 0.3} ${-r * 0.32} Z`}
                        fill="#fde047"
                        stroke={isDarkTheme ? '#fef9c3' : '#b45309'}
                        strokeWidth={Math.max(0.8, cellSize * 0.04)}
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                })}

                {/* Invisibility Power-Ups (W8–W20): glowing shield star orb */}
                {snap.powers.map((pw) => {
                  const cx = (pw.x + 0.5) * cellSize;
                  const cy = (pw.y + 0.5) * cellSize;
                  const r = cellSize * 0.32;
                  return (
                    <g key={`pw-${pw.x}-${pw.y}`} transform={`translate(${cx} ${cy})`}>
                      <circle r={r * 1.15} fill="#38bdf8" opacity={0.28} />
                      <circle
                        r={r}
                        fill="#0ea5e9"
                        stroke="#e0f2fe"
                        strokeWidth={Math.max(1.2, cellSize * 0.055)}
                      />
                      <path
                        d={`M0 ${-r * 0.58} L${r * 0.44} ${-r * 0.3} L${r * 0.38} ${r * 0.22} Q0 ${r * 0.62} ${-r * 0.38} ${r * 0.22} L${-r * 0.44} ${-r * 0.3} Z`}
                        fill="#ffffff"
                      />
                    </g>
                  );
                })}

                {/* Bombs (W8–W20) */}
                {snap.bombs.map((b) => {
                  const cx = (b.x + 0.5) * cellSize;
                  const cy = (b.y + 0.52) * cellSize;
                  const r = cellSize * 0.28;
                  return (
                    <g
                      key={`bomb-${b.x}-${b.y}`}
                      transform={`translate(${cx} ${cy})`}
                      opacity={isInvisible ? 0.55 : 1}
                    >
                      <rect
                        x={-r * 0.32}
                        y={-r * 1.18}
                        width={r * 0.64}
                        height={r * 0.35}
                        rx={2}
                        fill="#475569"
                        stroke="#0f172a"
                        strokeWidth={Math.max(0.8, cellSize * 0.035)}
                      />
                      <path
                        d={`M0 ${-r * 1.15} Q${r * 0.4} ${-r * 1.5} ${r * 0.72} ${-r * 1.28}`}
                        fill="none"
                        stroke="#d97706"
                        strokeWidth={Math.max(1, cellSize * 0.045)}
                        strokeLinecap="round"
                      />
                      <circle cx={r * 0.72} cy={-r * 1.28} r={r * 0.24} fill="#ef4444" />
                      <circle cx={r * 0.72} cy={-r * 1.28} r={r * 0.12} fill="#fde047" />
                      <circle
                        r={r}
                        fill="#1e293b"
                        stroke="#0f172a"
                        strokeWidth={Math.max(1, cellSize * 0.045)}
                      />
                      <circle cx={-r * 0.32} cy={-r * 0.28} r={r * 0.2} fill="#64748b" opacity={0.8} />
                    </g>
                  );
                })}
              </svg>

              {/* Ghosts Overlay (smooth sub-tile positioning) */}
              {snap.ghosts.map((g) => (
                <div
                  key={g.id}
                  className="pointer-events-none absolute z-20 flex items-center justify-center"
                  style={{
                    width: cellSize * 0.94,
                    height: cellSize * 0.94,
                    left: (g.x + 0.03) * cellSize,
                    top: (g.y + 0.03) * cellSize,
                    opacity: isInvisible ? 0.48 : 1,
                    transition: 'opacity 150ms ease',
                  }}
                >
                  <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-sm" aria-hidden="true">
                    <path
                      d="M16 88 V46 C16 24 31 10 50 10 C69 10 84 24 84 46 V88 Q74 78 66 88 Q58 78 50 88 Q42 78 34 88 Q26 78 16 88 Z"
                      fill={g.color}
                      stroke={g.eyeColor}
                      strokeWidth="5"
                      strokeLinejoin="round"
                    />
                    <circle cx="38" cy="45" r="10" fill="#ffffff" />
                    <circle cx="62" cy="45" r="10" fill="#ffffff" />
                    <circle
                      cx={38 + (g.dir === 'LEFT' ? -3 : g.dir === 'RIGHT' ? 3 : 0)}
                      cy={45 + (g.dir === 'UP' ? -3 : g.dir === 'DOWN' ? 3 : 0)}
                      r="5"
                      fill={g.eyeColor}
                    />
                    <circle
                      cx={62 + (g.dir === 'LEFT' ? -3 : g.dir === 'RIGHT' ? 3 : 0)}
                      cy={45 + (g.dir === 'UP' ? -3 : g.dir === 'DOWN' ? 3 : 0)}
                      r="5"
                      fill={g.eyeColor}
                    />
                  </svg>
                </div>
              ))}

              {/* Koko the Koala (smooth running animation + equipped Style Shop outfit!) */}
              <div
                className="pointer-events-none absolute z-30 flex items-center justify-center"
                style={{
                  width: cellSize * 1.06,
                  height: cellSize * 1.06,
                  left: (snap.koala.x - 0.03) * cellSize,
                  top: (snap.koala.y - 0.06) * cellSize,
                  opacity: isInvisible ? 0.68 : 1,
                  filter: isInvisible ? 'drop-shadow(0 0 8px #38bdf8)' : undefined,
                }}
              >
                <PlayerSprite
                  character="koko"
                  facing={snap.koala.dir}
                  pushing={false}
                  celebrating={snap.endReason === 'WIN'}
                  running={snap.koala.moving && !snap.endReason}
                  runPhase={snap.koala.runPhase}
                  outfit={outfit}
                />
              </div>
            </div>
          )}
        </div>

        {/* Compact Touch Directional Pad (ergonomic on phones/tablets, hidden on large desktop or unobtrusive) */}
        <div
          className="grid shrink-0 grid-cols-3 gap-1.5 pb-1 sm:landscape:self-center"
          aria-label={t.starRun.controlsAria}
        >
          <div />
          <button
            type="button"
            onPointerDown={() => queueDirection('UP')}
            className="toy-btn flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white/90 bg-white/88 text-[#1e3a1e] shadow-[0_3px_0_rgba(30,58,30,0.3)] active:translate-y-0.5 sm:h-13 sm:w-13"
            aria-label="Up"
          >
            <ArrowUp className="h-6 w-6" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => queueDirection('LEFT')}
            className="toy-btn flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white/90 bg-white/88 text-[#1e3a1e] shadow-[0_3px_0_rgba(30,58,30,0.3)] active:translate-y-0.5 sm:h-13 sm:w-13"
            aria-label="Left"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onPointerDown={() => queueDirection('DOWN')}
            className="toy-btn flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white/90 bg-white/88 text-[#1e3a1e] shadow-[0_3px_0_rgba(30,58,30,0.3)] active:translate-y-0.5 sm:h-13 sm:w-13"
            aria-label="Down"
          >
            <ArrowDown className="h-6 w-6" />
          </button>
          <button
            type="button"
            onPointerDown={() => queueDirection('RIGHT')}
            className="toy-btn flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white/90 bg-white/88 text-[#1e3a1e] shadow-[0_3px_0_rgba(30,58,30,0.3)] active:translate-y-0.5 sm:h-13 sm:w-13"
            aria-label="Right"
          >
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
      </main>

      {/* Win / Game Over Modal */}
      {snap.endReason && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-pop-in flex w-full max-w-sm flex-col items-center rounded-[32px] border-4 border-white bg-[#fffdf5] p-6 text-center shadow-[0_12px_0_#d1d5db,0_24px_48px_rgba(0,0,0,0.28)]">
            <div className="mb-2 h-24 w-24">
              <PlayerSprite
                character="koko"
                facing="DOWN"
                pushing={false}
                celebrating={snap.endReason === 'WIN'}
                outfit={outfit}
              />
            </div>

            <h2 className="font-display text-2xl font-bold text-[#1f3b1b]">
              {snap.endReason === 'WIN'
                ? t.starRun.winTitle
                : snap.endReason === 'BOMB'
                  ? t.starRun.bombLoseTitle
                  : t.starRun.ghostLoseTitle}
            </h2>

            <p className="mt-1 text-sm font-bold text-[#4b5563]">
              {snap.endReason === 'WIN'
                ? snap.addedStars > 0
                  ? t.common.newStarAdded
                  : t.common.alreadyCollectedStars
                : t.starRun.tryAgainHint}
            </p>

            {snap.endReason === 'WIN' && (
              <div className="my-3 flex items-center gap-1.5 rounded-2xl border-2 border-[#facc15] bg-[#fef9c3] px-4 py-1.5 font-display text-lg font-bold text-[#713f12]">
                <Star className="h-6 w-6 fill-[#fbbf24] text-[#b45309]" />
                <span>+1</span>
              </div>
            )}

            <div className="mt-4 flex w-full flex-col gap-2">
              {snap.endReason === 'WIN' && stageIdx < STAR_RUN_STAGES.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="toy-btn flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-base font-bold text-white shadow-[0_4px_0_#216b2d]"
                >
                  <span>{t.common.nextStage}</span>
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="toy-btn flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-base font-bold text-white shadow-[0_4px_0_#216b2d]"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>{t.common.restart}</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setView('STAGES');
                  }}
                  className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#d1e2c5] bg-white font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
                >
                  <Grid2x2 className="h-4 w-4" />
                  <span>{t.common.stages}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToPortal}
                  className="toy-btn flex h-11 items-center justify-center gap-1 rounded-2xl border-2 border-[#d1e2c5] bg-white font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8]"
                >
                  <Home className="h-4 w-4" />
                  <span>{t.common.home}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
