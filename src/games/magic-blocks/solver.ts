import { BoxEntity, Direction, ParsedLevel, Pos } from './types';

export const DIR_DELTAS: Record<Direction, Pos> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const DIRS: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

function isCornerDeadlock(
  x: number,
  y: number,
  variant: string,
  parsed: ParsedLevel
): boolean {
  if (parsed.targets[y][x]) {
    if (!parsed.colorMatch || parsed.targetColors[y][x] === variant) {
      return false;
    }
  }
  const up = y <= 0 || parsed.walls[y - 1][x];
  const down = y >= parsed.height - 1 || parsed.walls[y + 1][x];
  const left = x <= 0 || parsed.walls[y][x - 1];
  const right = x >= parsed.width - 1 || parsed.walls[y][x + 1];
  return (up || down) && (left || right);
}

/**
 * Returns IDs of boxes currently stuck in a non-matching wall corner.
 */
export function getDeadlockedBoxIds(
  parsed: ParsedLevel,
  boxes: BoxEntity[]
): Set<number> {
  const dead = new Set<number>();
  for (const b of boxes) {
    if (isCornerDeadlock(b.x, b.y, b.variant, parsed)) {
      dead.add(b.id);
    }
  }
  return dead;
}

export function isBoxLocked(parsed: ParsedLevel, box: BoxEntity): boolean {
  const target = parsed.targets[box.y]?.[box.x];
  if (!target) return false;
  if (!parsed.colorMatch) return true;
  return parsed.targetColors[box.y]?.[box.x] === box.variant;
}

export interface StepResult {
  moved: boolean;
  reason?: 'WALL' | 'LOCKED' | 'BLOCKED';
  pushed: boolean;
  lockedNow: boolean;
  player: Pos;
  boxes: BoxEntity[];
}

/**
 * Pure step transition enforcing walls, box collisions, and the target-lock rule:
 * once a block rests on a valid matching target, it cannot be pushed off again.
 */
export function tryStepState(
  parsed: ParsedLevel,
  player: Pos,
  boxes: BoxEntity[],
  dir: Direction
): StepResult {
  const delta = DIR_DELTAS[dir];
  const nx = player.x + delta.x;
  const ny = player.y + delta.y;

  if (
    nx < 0 ||
    ny < 0 ||
    nx >= parsed.width ||
    ny >= parsed.height ||
    parsed.walls[ny][nx]
  ) {
    return { moved: false, reason: 'WALL', pushed: false, lockedNow: false, player, boxes };
  }

  const boxIdx = boxes.findIndex((b) => b.x === nx && b.y === ny);
  if (boxIdx === -1) {
    return {
      moved: true,
      pushed: false,
      lockedNow: false,
      player: { x: nx, y: ny },
      boxes,
    };
  }

  const movedBox = boxes[boxIdx];
  if (isBoxLocked(parsed, movedBox)) {
    return { moved: false, reason: 'LOCKED', pushed: false, lockedNow: false, player, boxes };
  }

  const bx = nx + delta.x;
  const by = ny + delta.y;
  const blockedByWall =
    bx < 0 ||
    by < 0 ||
    bx >= parsed.width ||
    by >= parsed.height ||
    parsed.walls[by][bx];
  const blockedByBox = boxes.some((b) => b.x === bx && b.y === by);

  if (blockedByWall || blockedByBox) {
    return { moved: false, reason: 'BLOCKED', pushed: false, lockedNow: false, player, boxes };
  }

  const updatedBox: BoxEntity = { ...movedBox, x: bx, y: by };
  const nextBoxes = boxes.map((b, i) => (i === boxIdx ? updatedBox : b));
  const lockedNow = isBoxLocked(parsed, updatedBox);

  return {
    moved: true,
    pushed: true,
    lockedNow,
    player: { x: nx, y: ny },
    boxes: nextBoxes,
  };
}

interface SolveResult {
  firstDir: Direction | null;
  moves: number;
}

function runBfsSolve(
  parsed: ParsedLevel,
  player: Pos,
  boxes: BoxEntity[],
  maxStates: number
): SolveResult | null {
  const w = parsed.width;
  const h = parsed.height;

  const isWall = (idx: number): boolean => {
    const x = idx % w;
    const y = Math.floor(idx / w);
    return x < 0 || y < 0 || x >= w || y >= h || parsed.walls[y][x];
  };

  const targetColorAt = (idx: number): string | null => {
    const x = idx % w;
    const y = Math.floor(idx / w);
    if (!parsed.targets[y]?.[x]) return null;
    return parsed.colorMatch ? parsed.targetColors[y][x] : '*';
  };

  const isMatchedAt = (idx: number, v: string): boolean => {
    const tc = targetColorAt(idx);
    return parsed.colorMatch ? tc === v : tc !== null;
  };

  const isGoal = (bs: { idx: number; v: string }[]): boolean =>
    bs.every((b) => isMatchedAt(b.idx, b.v));

  const encode = (p: number, bs: { idx: number; v: string }[]): string => {
    const sorted = bs
      .slice()
      .sort((a, b) => (parsed.colorMatch ? a.v.localeCompare(b.v) : 0) || a.idx - b.idx);
    return `${p}|${sorted.map((b) => (parsed.colorMatch ? `${b.v}${b.idx}` : `${b.idx}`)).join(',')}`;
  };

  const startBoxes = boxes.map((b) => ({ idx: b.y * w + b.x, v: b.variant }));
  if (isGoal(startBoxes)) return { firstDir: null, moves: 0 };

  const cornerDead = (idx: number, v: string): boolean => {
    const x = idx % w;
    const y = Math.floor(idx / w);
    return isCornerDeadlock(x, y, v, parsed);
  };

  if (startBoxes.some((b) => cornerDead(b.idx, b.v))) return null;

  const startPlayer = player.y * w + player.x;
  const visited = new Set<string>([encode(startPlayer, startBoxes)]);

  const queue: {
    p: number;
    b: { idx: number; v: string }[];
    firstDir: Direction | null;
    depth: number;
  }[] = [{ p: startPlayer, b: startBoxes, firstDir: null, depth: 0 }];
  const dirOffsets = [-w, w, -1, 1];
  let head = 0;

  while (head < queue.length && head < maxStates) {
    const cur = queue[head++];

    const boxMap = new Map<number, number>();
    cur.b.forEach((b, i) => boxMap.set(b.idx, i));

    for (let i = 0; i < 4; i++) {
      const np = cur.p + dirOffsets[i];
      if (isWall(np)) continue;

      let nb = cur.b;
      if (boxMap.has(np)) {
        const bi = boxMap.get(np)!;
        const box = cur.b[bi];
        // Locked-on-target rule: boxes already placed on a matching objective cannot be pushed!
        if (isMatchedAt(box.idx, box.v)) continue;

        const bp = np + dirOffsets[i];
        if (isWall(bp) || boxMap.has(bp) || cornerDead(bp, box.v)) continue;
        nb = cur.b.map((item, idx) => (idx === bi ? { idx: bp, v: item.v } : item));

        if (isGoal(nb)) {
          return {
            firstDir: cur.firstDir ?? DIRS[i],
            moves: cur.depth + 1,
          };
        }
      }

      const key = encode(np, nb);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({
          p: np,
          b: nb,
          firstDir: cur.firstDir ?? DIRS[i],
          depth: cur.depth + 1,
        });
      }
    }
  }

  return null;
}

/**
 * Fast BFS solver that returns the next optimal direction for a hint.
 * Respects both color-match rules and target-locking (once locked, boxes stay put).
 */
export function findNextHintDirection(
  parsed: ParsedLevel,
  player: Pos,
  boxes: BoxEntity[],
  maxStates = 140000
): Direction | null {
  return runBfsSolve(parsed, player, boxes, maxStates)?.firstDir ?? null;
}

/**
 * Returns the exact minimum move count from start state under target-locking,
 * or null if unsolvable within maxStates.
 */
export function solveLevelOptimalMoves(
  parsed: ParsedLevel,
  maxStates = 180000
): number | null {
  return runBfsSolve(parsed, parsed.playerStart, parsed.boxesStart, maxStates)?.moves ?? null;
}

/**
 * Shortest walk-only path on empty floor tiles for tap-to-walk on Android/touch.
 */
export function findWalkPath(
  parsed: ParsedLevel,
  player: Pos,
  boxes: BoxEntity[],
  dest: Pos
): Direction[] | null {
  if (player.x === dest.x && player.y === dest.y) return null;
  if (
    dest.x < 0 ||
    dest.y < 0 ||
    dest.x >= parsed.width ||
    dest.y >= parsed.height ||
    parsed.walls[dest.y][dest.x]
  ) {
    return null;
  }

  const boxSet = new Set(boxes.map((b) => `${b.x},${b.y}`));
  if (boxSet.has(`${dest.x},${dest.y}`)) return null;

  const queue: { x: number; y: number; path: Direction[] }[] = [
    { x: player.x, y: player.y, path: [] },
  ];
  const visited = new Set<string>([`${player.x},${player.y}`]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === dest.x && cur.y === dest.y) {
      return cur.path;
    }

    for (const dir of DIRS) {
      const delta = DIR_DELTAS[dir];
      const nx = cur.x + delta.x;
      const ny = cur.y + delta.y;
      const key = `${nx},${ny}`;
      if (
        nx < 0 ||
        ny < 0 ||
        nx >= parsed.width ||
        ny >= parsed.height ||
        parsed.walls[ny][nx] ||
        boxSet.has(key) ||
        visited.has(key)
      ) {
        continue;
      }
      visited.add(key);
      queue.push({ x: nx, y: ny, path: [...cur.path, dir] });
    }
  }

  return null;
}
