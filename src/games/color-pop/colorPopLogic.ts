import { ColorPopStageDef, ColorPopTile, ColorPopTileColor } from './types';

export const COLOR_POP_PALETTE: ColorPopTileColor[] = [
  'red',
  'blue',
  'yellow',
  'purple',
  'green',
];

export const COLOR_POP_STAGES: ColorPopStageDef[] = [
  {
    id: 1,
    name: 'Bubble Start',
    cols: 5,
    rows: 5,
    colorCount: 3,
    moves: 10,
    targetScore: 30,
    par2: 50,
    par3: 75,
  },
  {
    id: 2,
    name: 'Garden Splash',
    cols: 6,
    rows: 5,
    colorCount: 3,
    moves: 11,
    targetScore: 45,
    par2: 75,
    par3: 110,
  },
  {
    id: 3,
    name: 'Sweet Trio',
    cols: 6,
    rows: 6,
    colorCount: 4,
    moves: 13,
    targetScore: 45,
    par2: 70,
    par3: 100,
  },
  {
    id: 4,
    name: 'Star Cascade',
    cols: 6,
    rows: 6,
    colorCount: 4,
    moves: 14,
    targetScore: 60,
    par2: 90,
    par3: 125,
  },
  {
    id: 5,
    name: 'Kitten Party',
    cols: 7,
    rows: 6,
    colorCount: 4,
    moves: 16,
    targetScore: 75,
    par2: 115,
    par3: 160,
  },
  {
    id: 6,
    name: 'Rainbow Burst',
    cols: 7,
    rows: 6,
    colorCount: 5,
    moves: 18,
    targetScore: 70,
    par2: 105,
    par3: 145,
  },
];

export const COLOR_POP_MAX_STARS = COLOR_POP_STAGES.length * 3;

export interface GridCoord {
  row: number;
  col: number;
}

export function cloneBoard(
  board: (ColorPopTile | null)[][]
): (ColorPopTile | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function scoreForClusterSize(size: number): number {
  if (size < 2) return 0;
  return size * size;
}

export function findConnectedCluster(
  board: (ColorPopTile | null)[][],
  startRow: number,
  startCol: number
): GridCoord[] {
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  if (startRow < 0 || startRow >= rows || startCol < 0 || startCol >= cols) {
    return [];
  }
  const target = board[startRow][startCol];
  if (!target) return [];

  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue: GridCoord[] = [{ row: startRow, col: startCol }];
  const cluster: GridCoord[] = [];
  visited[startRow][startCol] = true;

  const dirs = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    cluster.push(curr);

    for (const d of dirs) {
      const nr = curr.row + d.dr;
      const nc = curr.col + d.dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (visited[nr][nc]) continue;
      const tile = board[nr][nc];
      if (tile && tile.color === target.color) {
        visited[nr][nc] = true;
        queue.push({ row: nr, col: nc });
      }
    }
  }

  return cluster;
}

export function findAllClusters(
  board: (ColorPopTile | null)[][]
): GridCoord[][] {
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const clusters: GridCoord[][] = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (seen[r][c] || !board[r][c]) continue;
      const cluster = findConnectedCluster(board, r, c);
      for (const cell of cluster) {
        seen[cell.row][cell.col] = true;
      }
      if (cluster.length >= 2) {
        clusters.push(cluster);
      }
    }
  }

  return clusters;
}

export function findLargestCluster(
  board: (ColorPopTile | null)[][]
): GridCoord[] {
  const clusters = findAllClusters(board);
  if (clusters.length === 0) return [];
  let best = clusters[0];
  for (let i = 1; i < clusters.length; i += 1) {
    if (clusters[i].length > best.length) {
      best = clusters[i];
    }
  }
  return best;
}

export function hasValidMove(board: (ColorPopTile | null)[][]): boolean {
  return findAllClusters(board).length > 0;
}

export function countTiles(board: (ColorPopTile | null)[][]): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell) count += 1;
    }
  }
  return count;
}

export function applyPopCluster(
  board: (ColorPopTile | null)[][],
  cluster: GridCoord[]
): {
  board: (ColorPopTile | null)[][];
  poppedCount: number;
  scoreGain: number;
} {
  if (cluster.length < 2) {
    return { board: cloneBoard(board), poppedCount: 0, scoreGain: 0 };
  }

  const next = cloneBoard(board);
  const rows = next.length;
  const cols = rows > 0 ? next[0].length : 0;

  let poppedCount = 0;
  for (const cell of cluster) {
    if (
      cell.row >= 0 &&
      cell.row < rows &&
      cell.col >= 0 &&
      cell.col < cols &&
      next[cell.row][cell.col] !== null
    ) {
      next[cell.row][cell.col] = null;
      poppedCount += 1;
    }
  }

  if (poppedCount < 2) {
    return { board: cloneBoard(board), poppedCount: 0, scoreGain: 0 };
  }

  // Gravity drop inside each column
  for (let c = 0; c < cols; c += 1) {
    let writeRow = rows - 1;
    for (let r = rows - 1; r >= 0; r -= 1) {
      if (next[r][c] !== null) {
        if (writeRow !== r) {
          next[writeRow][c] = next[r][c];
          next[r][c] = null;
        }
        writeRow -= 1;
      }
    }
  }

  // Compact completely empty columns toward the left
  const nonEmptyCols: number[] = [];
  for (let c = 0; c < cols; c += 1) {
    if (next[rows - 1][c] !== null) {
      nonEmptyCols.push(c);
    }
  }

  if (nonEmptyCols.length < cols) {
    const compacted: (ColorPopTile | null)[][] = Array.from(
      { length: rows },
      () => Array(cols).fill(null)
    );
    nonEmptyCols.forEach((srcCol, dstCol) => {
      for (let r = 0; r < rows; r += 1) {
        compacted[r][dstCol] = next[r][srcCol];
      }
    });
    return {
      board: compacted,
      poppedCount,
      scoreGain: scoreForClusterSize(poppedCount),
    };
  }

  return {
    board: next,
    poppedCount,
    scoreGain: scoreForClusterSize(poppedCount),
  };
}

export function canReshuffleForPair(board: (ColorPopTile | null)[][]): boolean {
  const counts = new Map<ColorPopTileColor, number>();
  for (const row of board) {
    for (const tile of row) {
      if (!tile) continue;
      const nextCount = (counts.get(tile.color) || 0) + 1;
      if (nextCount >= 2) return true;
      counts.set(tile.color, nextCount);
    }
  }
  return false;
}

/**
 * Shuffles remaining non-null tiles while preserving exact tile counts and
 * guaranteeing at least one adjacent matching pair whenever one is possible.
 */
export function shuffleBoardPlayable(
  board: (ColorPopTile | null)[][],
  rng: () => number = Math.random
): (ColorPopTile | null)[][] {
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  const tiles: ColorPopTile[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const tile = board[r][c];
      if (tile) tiles.push({ ...tile });
    }
  }

  if (!canReshuffleForPair(board)) {
    return cloneBoard(board);
  }

  // Try random shuffles first
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const shuffled = [...tiles];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const candidate = cloneBoard(board);
    let idx = 0;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (candidate[r][c] !== null) {
          candidate[r][c] = shuffled[idx++];
        }
      }
    }
    if (hasValidMove(candidate)) {
      return candidate;
    }
  }

  // Deterministic fallback: group identical colors next to each other
  tiles.sort((a, b) => a.color.localeCompare(b.color));
  const candidate = cloneBoard(board);
  let idx = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (candidate[r][c] !== null) {
        candidate[r][c] = tiles[idx++];
      }
    }
  }
  return candidate;
}

export function createColorPopBoard(
  stage: ColorPopStageDef,
  rng: () => number = Math.random
): (ColorPopTile | null)[][] {
  const palette = COLOR_POP_PALETTE.slice(0, stage.colorCount);
  let nextId = 1;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const board: (ColorPopTile | null)[][] = [];
    for (let r = 0; r < stage.rows; r += 1) {
      const row: (ColorPopTile | null)[] = [];
      for (let c = 0; c < stage.cols; c += 1) {
        const color = palette[Math.floor(rng() * palette.length)];
        row.push({ id: nextId++, color });
      }
      board.push(row);
    }
    if (hasValidMove(board)) {
      return board;
    }
  }

  // Guaranteed playable fallback
  const board: (ColorPopTile | null)[][] = Array.from(
    { length: stage.rows },
    (_, r) =>
      Array.from({ length: stage.cols }, (_, c) => ({
        id: nextId++,
        color: palette[(r + c) % palette.length],
      }))
  );
  if (stage.cols >= 2) {
    board[0][1] = { id: nextId++, color: board[0][0]!.color };
  }
  return board;
}

export function getColorPopStarsForScore(
  stage: ColorPopStageDef,
  score: number
): number {
  if (score >= stage.par3) return 3;
  if (score >= stage.par2) return 2;
  if (score >= stage.targetScore) return 1;
  return 0;
}
