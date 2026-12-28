import { ColorPopStageDef, ColorPopTile, ColorPopTileColor } from './types';

export const COLOR_POP_PALETTE: ColorPopTileColor[] = [
  'red',
  'blue',
  'yellow',
  'purple',
  'green',
];

export const COLOR_POP_STAGES: ColorPopStageDef[] = [
  { id: 1, name: 'Bubble Start', cols: 5, rows: 5, colorCount: 3, moves: 10, targetScore: 30, par2: 50, par3: 75 },
  { id: 2, name: 'Garden Splash', cols: 6, rows: 5, colorCount: 3, moves: 11, targetScore: 45, par2: 75, par3: 110 },
  { id: 3, name: 'Sweet Trio', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 45, par2: 70, par3: 100 },
  { id: 4, name: 'Star Cascade', cols: 6, rows: 6, colorCount: 4, moves: 14, targetScore: 60, par2: 90, par3: 125 },
  { id: 5, name: 'Kitten Party', cols: 7, rows: 6, colorCount: 4, moves: 16, targetScore: 75, par2: 115, par3: 160 },
  { id: 6, name: 'Rainbow Burst', cols: 7, rows: 6, colorCount: 5, moves: 18, targetScore: 70, par2: 105, par3: 145 },
  { id: 7, name: 'Petal Stream Spark', cols: 6, rows: 5, colorCount: 3, moves: 11, targetScore: 150, par2: 255, par3: 365 },
  { id: 8, name: 'Petal Stream Splash', cols: 6, rows: 5, colorCount: 3, moves: 11, targetScore: 170, par2: 265, par3: 315 },
  { id: 9, name: 'Petal Stream Swirl', cols: 6, rows: 5, colorCount: 4, moves: 12, targetScore: 80, par2: 140, par3: 205 },
  { id: 10, name: 'Petal Stream Cascade', cols: 6, rows: 6, colorCount: 4, moves: 12, targetScore: 85, par2: 155, par3: 200 },
  { id: 11, name: 'Petal Stream Burst', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 80, par2: 150, par3: 210 },
  { id: 12, name: 'Petal Stream Crown', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 105, par2: 160, par3: 205 },
  { id: 13, name: 'Berry Breeze Spark', cols: 6, rows: 6, colorCount: 4, moves: 12, targetScore: 80, par2: 115, par3: 175 },
  { id: 14, name: 'Berry Breeze Splash', cols: 6, rows: 6, colorCount: 4, moves: 12, targetScore: 80, par2: 140, par3: 230 },
  { id: 15, name: 'Berry Breeze Swirl', cols: 6, rows: 6, colorCount: 4, moves: 12, targetScore: 80, par2: 135, par3: 210 },
  { id: 16, name: 'Berry Breeze Cascade', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 110, par2: 160, par3: 205 },
  { id: 17, name: 'Berry Breeze Burst', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 80, par2: 140, par3: 185 },
  { id: 18, name: 'Berry Breeze Crown', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 105, par2: 180, par3: 250 },
  { id: 19, name: 'Starlight Pool Spark', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 85, par2: 155, par3: 215 },
  { id: 20, name: 'Starlight Pool Splash', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 100, par2: 150, par3: 215 },
  { id: 21, name: 'Starlight Pool Swirl', cols: 6, rows: 6, colorCount: 4, moves: 13, targetScore: 115, par2: 175, par3: 235 },
  { id: 22, name: 'Starlight Pool Cascade', cols: 6, rows: 6, colorCount: 4, moves: 14, targetScore: 115, par2: 185, par3: 260 },
  { id: 23, name: 'Starlight Pool Burst', cols: 6, rows: 6, colorCount: 4, moves: 14, targetScore: 125, par2: 170, par3: 210 },
  { id: 24, name: 'Starlight Pool Crown', cols: 6, rows: 6, colorCount: 4, moves: 14, targetScore: 140, par2: 210, par3: 290 },
  { id: 25, name: 'Ribbon Hill Spark', cols: 7, rows: 6, colorCount: 4, moves: 14, targetScore: 105, par2: 165, par3: 235 },
  { id: 26, name: 'Ribbon Hill Splash', cols: 7, rows: 6, colorCount: 4, moves: 14, targetScore: 105, par2: 155, par3: 290 },
  { id: 27, name: 'Ribbon Hill Swirl', cols: 7, rows: 6, colorCount: 4, moves: 14, targetScore: 120, par2: 180, par3: 235 },
  { id: 28, name: 'Ribbon Hill Cascade', cols: 7, rows: 6, colorCount: 4, moves: 14, targetScore: 110, par2: 180, par3: 265 },
  { id: 29, name: 'Ribbon Hill Burst', cols: 7, rows: 6, colorCount: 4, moves: 15, targetScore: 115, par2: 190, par3: 255 },
  { id: 30, name: 'Ribbon Hill Crown', cols: 7, rows: 6, colorCount: 4, moves: 15, targetScore: 135, par2: 215, par3: 325 },
  { id: 31, name: 'Candy Clouds Spark', cols: 7, rows: 6, colorCount: 4, moves: 15, targetScore: 120, par2: 195, par3: 290 },
  { id: 32, name: 'Candy Clouds Splash', cols: 7, rows: 6, colorCount: 4, moves: 15, targetScore: 125, par2: 195, par3: 320 },
  { id: 33, name: 'Candy Clouds Swirl', cols: 7, rows: 6, colorCount: 4, moves: 15, targetScore: 120, par2: 210, par3: 290 },
  { id: 34, name: 'Candy Clouds Cascade', cols: 7, rows: 6, colorCount: 5, moves: 15, targetScore: 80, par2: 115, par3: 165 },
  { id: 35, name: 'Candy Clouds Burst', cols: 7, rows: 6, colorCount: 5, moves: 16, targetScore: 90, par2: 145, par3: 180 },
  { id: 36, name: 'Candy Clouds Crown', cols: 7, rows: 6, colorCount: 5, moves: 16, targetScore: 100, par2: 155, par3: 210 },
  { id: 37, name: 'Crystal Garden Spark', cols: 7, rows: 6, colorCount: 5, moves: 16, targetScore: 85, par2: 140, par3: 175 },
  { id: 38, name: 'Crystal Garden Splash', cols: 7, rows: 6, colorCount: 5, moves: 16, targetScore: 90, par2: 130, par3: 190 },
  { id: 39, name: 'Crystal Garden Swirl', cols: 7, rows: 6, colorCount: 5, moves: 16, targetScore: 85, par2: 130, par3: 185 },
  { id: 40, name: 'Crystal Garden Cascade', cols: 7, rows: 6, colorCount: 5, moves: 17, targetScore: 110, par2: 145, par3: 200 },
  { id: 41, name: 'Crystal Garden Burst', cols: 7, rows: 6, colorCount: 5, moves: 17, targetScore: 100, par2: 145, par3: 220 },
  { id: 42, name: 'Crystal Garden Crown', cols: 7, rows: 6, colorCount: 5, moves: 17, targetScore: 110, par2: 165, par3: 215 },
  { id: 43, name: 'Moonlit Lake Spark', cols: 7, rows: 7, colorCount: 5, moves: 17, targetScore: 105, par2: 135, par3: 210 },
  { id: 44, name: 'Moonlit Lake Splash', cols: 7, rows: 7, colorCount: 5, moves: 17, targetScore: 110, par2: 150, par3: 205 },
  { id: 45, name: 'Moonlit Lake Swirl', cols: 7, rows: 7, colorCount: 5, moves: 17, targetScore: 110, par2: 140, par3: 205 },
  { id: 46, name: 'Moonlit Lake Cascade', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 120, par2: 160, par3: 235 },
  { id: 47, name: 'Moonlit Lake Burst', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 120, par2: 170, par3: 220 },
  { id: 48, name: 'Moonlit Lake Crown', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 115, par2: 180, par3: 250 },
  { id: 49, name: 'Prism Valley Spark', cols: 7, rows: 7, colorCount: 5, moves: 17, targetScore: 110, par2: 150, par3: 200 },
  { id: 50, name: 'Prism Valley Splash', cols: 7, rows: 7, colorCount: 5, moves: 17, targetScore: 115, par2: 160, par3: 230 },
  { id: 51, name: 'Prism Valley Swirl', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 115, par2: 170, par3: 245 },
  { id: 52, name: 'Prism Valley Cascade', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 125, par2: 200, par3: 285 },
  { id: 53, name: 'Prism Valley Burst', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 120, par2: 165, par3: 210 },
  { id: 54, name: 'Prism Valley Crown', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 115, par2: 175, par3: 230 },
  { id: 55, name: 'Rainbow Summit Spark', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 125, par2: 190, par3: 260 },
  { id: 56, name: 'Rainbow Summit Splash', cols: 7, rows: 7, colorCount: 5, moves: 18, targetScore: 120, par2: 175, par3: 260 },
  { id: 57, name: 'Rainbow Summit Swirl', cols: 7, rows: 7, colorCount: 5, moves: 19, targetScore: 150, par2: 200, par3: 250 },
  { id: 58, name: 'Rainbow Summit Cascade', cols: 8, rows: 7, colorCount: 5, moves: 19, targetScore: 135, par2: 200, par3: 270 },
  { id: 59, name: 'Rainbow Summit Burst', cols: 8, rows: 7, colorCount: 5, moves: 19, targetScore: 135, par2: 175, par3: 220 },
  { id: 60, name: 'Rainbow Summit Crown', cols: 8, rows: 7, colorCount: 5, moves: 19, targetScore: 140, par2: 185, par3: 270 },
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
