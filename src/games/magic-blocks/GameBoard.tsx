import React, { useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import {
  BlockSprite,
  PlayerSprite,
  TargetPadSprite,
  WallSprite,
} from '../../shared/components/Sprites';
import { MiloOutfit } from '../../shared/types';
import { isBoxMatched } from './levels';
import { BoxEntity, Direction, ParsedLevel, Pos, WorldTheme } from './types';

interface GameBoardProps {
  parsed: ParsedLevel;
  theme: WorldTheme;
  player: Pos;
  boxes: BoxEntity[];
  facing: Direction;
  pushing: boolean;
  bumping: boolean;
  won: boolean;
  hintDir: Direction | null;
  deadlockedIds: Set<number>;
  outfit: MiloOutfit;
  fitWidth?: number;
  fitHeight?: number;
  onSwipe: (dir: Direction) => void;
  onTileTap: (x: number, y: number) => void;
}

const SWIPE_THRESHOLD = 24;

export const GameBoard: React.FC<GameBoardProps> = ({
  parsed,
  theme,
  player,
  boxes,
  facing,
  pushing,
  bumping,
  won,
  hintDir,
  deadlockedIds,
  outfit,
  fitWidth,
  fitHeight,
  onSwipe,
  onTileTap,
}) => {
  const { t } = useI18n();
  const pointerStart = useRef<{
    x: number;
    y: number;
    tileX: number;
    tileY: number;
    swiped: boolean;
  } | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);

  const getTileFromClient = (clientX: number, clientY: number): Pos | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = Math.floor(((clientX - rect.left) / rect.width) * parsed.width);
    const y = Math.floor(((clientY - rect.top) / rect.height) * parsed.height);
    if (x < 0 || y < 0 || x >= parsed.width || y >= parsed.height) return null;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const tile = getTileFromClient(e.clientX, e.clientY);
    if (!tile) return;
    pointerStart.current = {
      x: e.clientX,
      y: e.clientY,
      tileX: tile.x,
      tileY: tile.y,
      swiped: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic pointers
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current || pointerStart.current.swiped) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) >= SWIPE_THRESHOLD) {
      pointerStart.current.swiped = true;
      if (absX > absY) {
        onSwipe(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        onSwipe(dy > 0 ? 'DOWN' : 'UP');
      }
      pointerStart.current = {
        x: e.clientX,
        y: e.clientY,
        tileX: pointerStart.current.tileX,
        tileY: pointerStart.current.tileY,
        swiped: false,
      };
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start.swiped) {
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist < 14) {
        onTileTap(start.tileX, start.tileY);
      }
    }
  };

  const cellW = 100 / parsed.width;
  const cellH = 100 / parsed.height;

  const renderHintBadge = () => {
    if (!hintDir || won) return null;
    const offsets: Record<Direction, { dx: number; dy: number; Icon: typeof ArrowUp }> = {
      UP: { dx: 0, dy: -0.95, Icon: ArrowUp },
      DOWN: { dx: 0, dy: 0.95, Icon: ArrowDown },
      LEFT: { dx: -0.95, dy: 0, Icon: ArrowLeft },
      RIGHT: { dx: 0.95, dy: 0, Icon: ArrowRight },
    };
    const { dx, dy, Icon } = offsets[hintDir];
    return (
      <div
        className="pointer-events-none absolute z-30 flex items-center justify-center transition-transform duration-150"
        style={{
          width: `${cellW}%`,
          height: `${cellH}%`,
          left: 0,
          top: 0,
          transform: `translate3d(${(player.x + dx) * 100}%, ${(player.y + dy) * 100}%, 0)`,
        }}
      >
        <div className="animate-hint-arrow flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#a16207] bg-[#fde047] text-[#713f12] shadow-[0_3px_10px_rgba(161,98,7,0.45)]">
          <Icon className="h-6 w-6 stroke-[3]" />
        </div>
      </div>
    );
  };

  return (
    <div
      className={`relative mx-auto w-fit max-w-full shrink-0 rounded-[26px] p-2 sm:p-2.5 ${
        bumping ? 'animate-bump-shake' : ''
      }`}
      style={{
        backgroundColor: theme.frameOuter,
        boxShadow: `0 8px 0 ${theme.frameShadow}, 0 16px 26px rgba(28, 42, 32, 0.24)`,
        border: `3px solid ${theme.frameShadow}`,
      }}
    >
      <div
        className="overflow-hidden rounded-[18px] p-1"
        style={{
          backgroundColor: theme.frameInner,
          boxShadow: 'inset 0 3px 6px rgba(0, 0, 0, 0.22)',
        }}
      >
        <div
          ref={boardRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
          className="relative max-h-full max-w-full select-none overflow-hidden rounded-[14px] touch-none cursor-pointer"
          style={{
            width: fitWidth && fitWidth > 0 ? `${fitWidth}px` : 'min(84vw, 440px)',
            height: fitHeight && fitHeight > 0 ? `${fitHeight}px` : undefined,
            aspectRatio: `${parsed.width} / ${parsed.height}`,
            backgroundColor: theme.floorDark,
          }}
          role="application"
          aria-label={t.magicBlocks.boardAria}
        >
          <div
            className="grid h-full w-full"
            style={{
              gridTemplateColumns: `repeat(${parsed.width}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${parsed.height}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: parsed.height }).map((_, y) =>
              Array.from({ length: parsed.width }).map((__, x) => {
                const isWall = parsed.walls[y][x];
                const isTarget = parsed.targets[y][x];
                const isLight = (x + y) % 2 === 0;
                return (
                  <div
                    key={`${x}-${y}`}
                    className="relative flex items-center justify-center"
                    style={{
                      backgroundColor: isLight ? theme.floorLight : theme.floorDark,
                      boxShadow: `inset 0 0 0 0.5px ${theme.floorGridLine}`,
                    }}
                  >
                    {isWall ? (
                      <div className="h-full w-full p-[3%]">
                        <WallSprite world={theme.id} seed={x * 7 + y * 13} />
                      </div>
                    ) : isTarget ? (
                      <div className="h-[78%] w-[78%]">
                        <TargetPadSprite
                          matchColor={parsed.colorMatch ? parsed.targetColors[y][x] : null}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>

          {boxes.map((box) => {
            const onTarget = isBoxMatched(parsed, box);
            const isDead = deadlockedIds.has(box.id);
            return (
              <div
                key={box.id}
                className="pointer-events-none absolute z-10 flex items-center justify-center p-[0.9%] will-change-transform"
                style={{
                  width: `${cellW}%`,
                  height: `${cellH}%`,
                  left: 0,
                  top: 0,
                  transform: `translate3d(${box.x * 100}%, ${box.y * 100}%, 0)`,
                  transition: 'transform 135ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <BlockSprite
                  variant={box.variant}
                  onTarget={onTarget}
                  deadlocked={isDead}
                />
              </div>
            );
          })}

          <div
            className="pointer-events-none absolute z-20 flex items-center justify-center p-[0.6%] will-change-transform"
            style={{
              width: `${cellW}%`,
              height: `${cellH}%`,
              left: 0,
              top: 0,
              transform: `translate3d(${player.x * 100}%, ${player.y * 100}%, 0)`,
              transition: 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <PlayerSprite
              facing={facing}
              pushing={pushing}
              celebrating={won}
              outfit={outfit}
            />
          </div>

          {renderHintBadge()}
        </div>
      </div>
    </div>
  );
};
