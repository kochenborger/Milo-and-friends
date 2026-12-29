import { ColorPopStageDef, ColorPopTile, ColorPopTileColor } from './types';

export const COLOR_POP_PALETTE: ColorPopTileColor[] = [
  'red',
  'blue',
  'yellow',
  'purple',
  'green',
];

export interface GridCoord {
  row: number;
  col: number;
}

export function isFixedStone(tile: ColorPopTile | null | undefined): boolean {
  return Boolean(tile?.fixed);
}

/**
 * 60 progressive Color Pop stages (10 worlds × 6 stages) — one board per stage:
 * - World 1 (1–6): 6×6, 3 colors, 0 fixed stone blocks
 * - World 2 (7–12): 6×6, 3 colors, 1 fixed stone block
 * - World 3 (13–18): 7×6, 3 colors, 2 fixed stone blocks
 * - World 4 (19–24): 7×7, 4 colors, 3 fixed stone blocks
 * - World 5 (25–30): 7×7, 4 colors, 4 fixed stone blocks
 * - World 6 (31–36): 8×7, 4 colors, 5 fixed stone blocks
 * - World 7 (37–42): 8×7, 4 colors, 6 fixed stone blocks
 * - World 8 (43–48): 8×8, 4 colors, 7 fixed stone blocks
 * - World 9 (49–54): 8×8, 5 colors, 8 fixed stone blocks
 * - World 10 (55–60): 9×8, 5 colors, 9 fixed stone blocks
 */
export const COLOR_POP_STAGES: ColorPopStageDef[] = [
  // World 1 — Bubble Meadow (6x6, 3 colors, 0 stones)
  { id: 1, name: 'Bubble Start', cols: 6, rows: 6, colorCount: 3, fixedCount: 0, moves: 10, targetScore: 65, par2: 105, par3: 150 },
  { id: 2, name: 'Garden Splash', cols: 6, rows: 6, colorCount: 3, fixedCount: 0, moves: 10, targetScore: 70, par2: 112, par3: 160 },
  { id: 3, name: 'Sweet Trio', cols: 6, rows: 6, colorCount: 3, fixedCount: 0, moves: 10, targetScore: 75, par2: 120, par3: 168 },
  { id: 4, name: 'Star Cascade', cols: 6, rows: 6, colorCount: 3, fixedCount: 0, moves: 11, targetScore: 80, par2: 126, par3: 176 },
  { id: 5, name: 'Kitten Party', cols: 6, rows: 6, colorCount: 3, fixedCount: 0, moves: 11, targetScore: 85, par2: 132, par3: 185 },
  { id: 6, name: 'Rainbow Burst', cols: 6, rows: 6, colorCount: 3, fixedCount: 0, moves: 11, targetScore: 90, par2: 140, par3: 195 },

  // World 2 — Petal Stream (6x6, 3 colors, 1 stone)
  { id: 7, name: 'Petal Stream I', cols: 6, rows: 6, colorCount: 3, fixedCount: 1, moves: 10, targetScore: 70, par2: 110, par3: 155 },
  { id: 8, name: 'Petal Stream II', cols: 6, rows: 6, colorCount: 3, fixedCount: 1, moves: 10, targetScore: 75, par2: 116, par3: 164 },
  { id: 9, name: 'Petal Stream III', cols: 6, rows: 6, colorCount: 3, fixedCount: 1, moves: 10, targetScore: 80, par2: 124, par3: 172 },
  { id: 10, name: 'Petal Stream IV', cols: 6, rows: 6, colorCount: 3, fixedCount: 1, moves: 11, targetScore: 85, par2: 130, par3: 180 },
  { id: 11, name: 'Petal Stream V', cols: 6, rows: 6, colorCount: 3, fixedCount: 1, moves: 11, targetScore: 90, par2: 138, par3: 190 },
  { id: 12, name: 'Petal Stream VI', cols: 6, rows: 6, colorCount: 3, fixedCount: 1, moves: 11, targetScore: 95, par2: 145, par3: 200 },

  // World 3 — Berry Breeze (7x6, 3 colors, 2 stones)
  { id: 13, name: 'Berry Breeze I', cols: 7, rows: 6, colorCount: 3, fixedCount: 2, moves: 12, targetScore: 75, par2: 115, par3: 160 },
  { id: 14, name: 'Berry Breeze II', cols: 7, rows: 6, colorCount: 3, fixedCount: 2, moves: 12, targetScore: 80, par2: 122, par3: 168 },
  { id: 15, name: 'Berry Breeze III', cols: 7, rows: 6, colorCount: 3, fixedCount: 2, moves: 12, targetScore: 85, par2: 128, par3: 176 },
  { id: 16, name: 'Berry Breeze IV', cols: 7, rows: 6, colorCount: 3, fixedCount: 2, moves: 13, targetScore: 90, par2: 134, par3: 185 },
  { id: 17, name: 'Berry Breeze V', cols: 7, rows: 6, colorCount: 3, fixedCount: 2, moves: 13, targetScore: 95, par2: 140, par3: 195 },
  { id: 18, name: 'Berry Breeze VI', cols: 7, rows: 6, colorCount: 3, fixedCount: 2, moves: 13, targetScore: 100, par2: 145, par3: 205 },

  // World 4 — Starlight Pool (7x7, 4 colors, 3 stones)
  { id: 19, name: 'Starlight Pool I', cols: 7, rows: 7, colorCount: 4, fixedCount: 3, moves: 15, targetScore: 70, par2: 105, par3: 145 },
  { id: 20, name: 'Starlight Pool II', cols: 7, rows: 7, colorCount: 4, fixedCount: 3, moves: 15, targetScore: 75, par2: 112, par3: 152 },
  { id: 21, name: 'Starlight Pool III', cols: 7, rows: 7, colorCount: 4, fixedCount: 3, moves: 15, targetScore: 80, par2: 118, par3: 160 },
  { id: 22, name: 'Starlight Pool IV', cols: 7, rows: 7, colorCount: 4, fixedCount: 3, moves: 16, targetScore: 85, par2: 124, par3: 166 },
  { id: 23, name: 'Starlight Pool V', cols: 7, rows: 7, colorCount: 4, fixedCount: 3, moves: 16, targetScore: 90, par2: 130, par3: 174 },
  { id: 24, name: 'Starlight Pool VI', cols: 7, rows: 7, colorCount: 4, fixedCount: 3, moves: 16, targetScore: 95, par2: 135, par3: 180 },

  // World 5 — Ribbon Hill (7x7, 4 colors, 4 stones)
  { id: 25, name: 'Ribbon Hill I', cols: 7, rows: 7, colorCount: 4, fixedCount: 4, moves: 15, targetScore: 75, par2: 110, par3: 148 },
  { id: 26, name: 'Ribbon Hill II', cols: 7, rows: 7, colorCount: 4, fixedCount: 4, moves: 15, targetScore: 80, par2: 116, par3: 155 },
  { id: 27, name: 'Ribbon Hill III', cols: 7, rows: 7, colorCount: 4, fixedCount: 4, moves: 15, targetScore: 84, par2: 122, par3: 162 },
  { id: 28, name: 'Ribbon Hill IV', cols: 7, rows: 7, colorCount: 4, fixedCount: 4, moves: 16, targetScore: 88, par2: 128, par3: 168 },
  { id: 29, name: 'Ribbon Hill V', cols: 7, rows: 7, colorCount: 4, fixedCount: 4, moves: 16, targetScore: 94, par2: 132, par3: 175 },
  { id: 30, name: 'Ribbon Hill VI', cols: 7, rows: 7, colorCount: 4, fixedCount: 4, moves: 16, targetScore: 98, par2: 138, par3: 182 },

  // World 6 — Candy Clouds (8x7, 4 colors, 5 stones)
  { id: 31, name: 'Candy Clouds I', cols: 8, rows: 7, colorCount: 4, fixedCount: 5, moves: 17, targetScore: 80, par2: 118, par3: 158 },
  { id: 32, name: 'Candy Clouds II', cols: 8, rows: 7, colorCount: 4, fixedCount: 5, moves: 17, targetScore: 85, par2: 124, par3: 166 },
  { id: 33, name: 'Candy Clouds III', cols: 8, rows: 7, colorCount: 4, fixedCount: 5, moves: 17, targetScore: 90, par2: 130, par3: 174 },
  { id: 34, name: 'Candy Clouds IV', cols: 8, rows: 7, colorCount: 4, fixedCount: 5, moves: 18, targetScore: 95, par2: 136, par3: 180 },
  { id: 35, name: 'Candy Clouds V', cols: 8, rows: 7, colorCount: 4, fixedCount: 5, moves: 18, targetScore: 100, par2: 142, par3: 188 },
  { id: 36, name: 'Candy Clouds VI', cols: 8, rows: 7, colorCount: 4, fixedCount: 5, moves: 18, targetScore: 105, par2: 148, par3: 195 },

  // World 7 — Crystal Garden (8x7, 4 colors, 6 stones)
  { id: 37, name: 'Crystal Garden I', cols: 8, rows: 7, colorCount: 4, fixedCount: 6, moves: 17, targetScore: 82, par2: 120, par3: 155 },
  { id: 38, name: 'Crystal Garden II', cols: 8, rows: 7, colorCount: 4, fixedCount: 6, moves: 17, targetScore: 86, par2: 125, par3: 162 },
  { id: 39, name: 'Crystal Garden III', cols: 8, rows: 7, colorCount: 4, fixedCount: 6, moves: 17, targetScore: 92, par2: 132, par3: 168 },
  { id: 40, name: 'Crystal Garden IV', cols: 8, rows: 7, colorCount: 4, fixedCount: 6, moves: 18, targetScore: 96, par2: 138, par3: 176 },
  { id: 41, name: 'Crystal Garden V', cols: 8, rows: 7, colorCount: 4, fixedCount: 6, moves: 18, targetScore: 102, par2: 142, par3: 184 },
  { id: 42, name: 'Crystal Garden VI', cols: 8, rows: 7, colorCount: 4, fixedCount: 6, moves: 18, targetScore: 106, par2: 148, par3: 190 },

  // World 8 — Moonlit Lake (8x8, 4 colors, 7 stones)
  { id: 43, name: 'Moonlit Lake I', cols: 8, rows: 8, colorCount: 4, fixedCount: 7, moves: 19, targetScore: 90, par2: 130, par3: 168 },
  { id: 44, name: 'Moonlit Lake II', cols: 8, rows: 8, colorCount: 4, fixedCount: 7, moves: 19, targetScore: 95, par2: 135, par3: 174 },
  { id: 45, name: 'Moonlit Lake III', cols: 8, rows: 8, colorCount: 4, fixedCount: 7, moves: 19, targetScore: 100, par2: 140, par3: 180 },
  { id: 46, name: 'Moonlit Lake IV', cols: 8, rows: 8, colorCount: 4, fixedCount: 7, moves: 20, targetScore: 105, par2: 146, par3: 188 },
  { id: 47, name: 'Moonlit Lake V', cols: 8, rows: 8, colorCount: 4, fixedCount: 7, moves: 20, targetScore: 110, par2: 152, par3: 194 },
  { id: 48, name: 'Moonlit Lake VI', cols: 8, rows: 8, colorCount: 4, fixedCount: 7, moves: 20, targetScore: 115, par2: 158, par3: 200 },

  // World 9 — Prism Valley (8x8, 5 colors, 8 stones)
  { id: 49, name: 'Prism Valley I', cols: 8, rows: 8, colorCount: 5, fixedCount: 8, moves: 21, targetScore: 85, par2: 118, par3: 150 },
  { id: 50, name: 'Prism Valley II', cols: 8, rows: 8, colorCount: 5, fixedCount: 8, moves: 21, targetScore: 90, par2: 122, par3: 156 },
  { id: 51, name: 'Prism Valley III', cols: 8, rows: 8, colorCount: 5, fixedCount: 8, moves: 21, targetScore: 95, par2: 128, par3: 162 },
  { id: 52, name: 'Prism Valley IV', cols: 8, rows: 8, colorCount: 5, fixedCount: 8, moves: 22, targetScore: 100, par2: 132, par3: 168 },
  { id: 53, name: 'Prism Valley V', cols: 8, rows: 8, colorCount: 5, fixedCount: 8, moves: 22, targetScore: 105, par2: 138, par3: 172 },
  { id: 54, name: 'Prism Valley VI', cols: 8, rows: 8, colorCount: 5, fixedCount: 8, moves: 22, targetScore: 110, par2: 142, par3: 178 },

  // World 10 — Rainbow Summit (9x8, 5 colors, 9 stones)
  { id: 55, name: 'Rainbow Summit I', cols: 9, rows: 8, colorCount: 5, fixedCount: 9, moves: 23, targetScore: 95, par2: 132, par3: 168 },
  { id: 56, name: 'Rainbow Summit II', cols: 9, rows: 8, colorCount: 5, fixedCount: 9, moves: 23, targetScore: 100, par2: 138, par3: 175 },
  { id: 57, name: 'Rainbow Summit III', cols: 9, rows: 8, colorCount: 5, fixedCount: 9, moves: 23, targetScore: 105, par2: 144, par3: 182 },
  { id: 58, name: 'Rainbow Summit IV', cols: 9, rows: 8, colorCount: 5, fixedCount: 9, moves: 24, targetScore: 110, par2: 150, par3: 188 },
  { id: 59, name: 'Rainbow Summit V', cols: 9, rows: 8, colorCount: 5, fixedCount: 9, moves: 24, targetScore: 115, par2: 155, par3: 195 },
  { id: 60, name: 'Rainbow Summit VI', cols: 9, rows: 8, colorCount: 5, fixedCount: 9, moves: 24, targetScore: 120, par2: 160, par3: 202 },
];

export const COLOR_POP_MAX_STARS = COLOR_POP_STAGES.length * 3;

/**
 * Deterministic, well-spaced positions for fixed indestructible stone blocks.
 * Stones avoid trapping lone corners while creating real tactical corridors.
 */
export function getFixedStoneCoords(stage: ColorPopStageDef): GridCoord[] {
  const count = Math.max(0, Math.min(stage.fixedCount, stage.rows * stage.cols - 4));
  if (count === 0) return [];

  const coords: GridCoord[] = [];
  const used = new Set<string>();
  const add = (row: number, col: number) => {
    if (row < 0 || row >= stage.rows || col < 0 || col >= stage.cols) return;
    const key = `${row},${col}`;
    if (used.has(key)) return;
    used.add(key);
    coords.push({ row, col });
  };

  // Pick a pleasing stage-specific offset inside the interior so each stage feels distinct
  const innerRows = Math.max(1, stage.rows - 2);
  const innerCols = Math.max(1, stage.cols - 2);
  const candidates: GridCoord[] = [];
  for (let r = 1; r < stage.rows - 1; r += 1) {
    for (let c = 1; c < stage.cols - 1; c += 1) {
      candidates.push({ row: r, col: c });
    }
  }
  // If we ever need more stones than interior cells, include non-corner edge cells
  for (let r = 0; r < stage.rows; r += 1) {
    for (let c = 0; c < stage.cols; c += 1) {
      const isCorner =
        (r === 0 || r === stage.rows - 1) && (c === 0 || c === stage.cols - 1);
      const isInterior =
        r > 0 && r < stage.rows - 1 && c > 0 && c < stage.cols - 1;
      if (!isInterior && !isCorner) {
        candidates.push({ row: r, col: c });
      }
    }
  }

  // Spread stones nicely using a deterministic checkerboard-preferring stride
  const stride = Math.max(2, Math.floor((innerRows * innerCols) / Math.max(1, count)));
  const startOffset = (stage.id * 3) % Math.max(1, candidates.length);
  for (let pass = 0; pass < 2 && coords.length < count; pass += 1) {
    for (let i = 0; i < candidates.length && coords.length < count; i += 1) {
      const idx = (startOffset + i * (pass === 0 ? stride : 1)) % candidates.length;
      const cand = candidates[idx];
      if (pass === 0) {
        // First pass avoids direct orthogonal adjacency to keep clusters open
        const nearStone = coords.some(
          (s) => Math.abs(s.row - cand.row) + Math.abs(s.col - cand.col) <= 1
        );
        if (nearStone) continue;
      }
      add(cand.row, cand.col);
    }
  }

  return coords;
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
  if (!target || isFixedStone(target)) return [];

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
      if (tile && !isFixedStone(tile) && tile.color === target.color) {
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
      const tile = board[r][c];
      if (seen[r][c] || !tile || isFixedStone(tile)) continue;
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

/** Counts movable (non-stone) tiles remaining on the board. */
export function countTiles(board: (ColorPopTile | null)[][]): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell && !isFixedStone(cell)) count += 1;
    }
  }
  return count;
}

/** Counts indestructible fixed stone blocks on the board. */
export function countFixedStones(board: (ColorPopTile | null)[][]): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (isFixedStone(cell)) count += 1;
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
      next[cell.row][cell.col] !== null &&
      !isFixedStone(next[cell.row][cell.col])
    ) {
      next[cell.row][cell.col] = null;
      poppedCount += 1;
    }
  }

  if (poppedCount < 2) {
    return { board: cloneBoard(board), poppedCount: 0, scoreGain: 0 };
  }

  let hasAnyStone = false;

  // Segmented gravity drop: fixed stone blocks stay pinned while tiles fall
  // cleanly within each vertical segment above or below a stone.
  for (let c = 0; c < cols; c += 1) {
    let writeRow = rows - 1;
    for (let r = rows - 1; r >= 0; r -= 1) {
      const cell = next[r][c];
      if (isFixedStone(cell)) {
        hasAnyStone = true;
        writeRow = r - 1;
        continue;
      }
      if (cell !== null) {
        if (writeRow !== r) {
          next[writeRow][c] = cell;
          next[r][c] = null;
        }
        writeRow -= 1;
      }
    }
  }

  // Only compact empty columns horizontally when no fixed stones are pinned,
  // keeping stone obstacles predictable and anchored in place.
  if (!hasAnyStone) {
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
      if (!tile || isFixedStone(tile)) continue;
      const nextCount = (counts.get(tile.color) || 0) + 1;
      if (nextCount >= 2) return true;
      counts.set(tile.color, nextCount);
    }
  }
  return false;
}

/**
 * Shuffles remaining movable tiles while keeping fixed stone blocks pinned in
 * place and guaranteeing at least one adjacent matching pair whenever possible.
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
      if (tile && !isFixedStone(tile)) tiles.push({ ...tile });
    }
  }

  if (!canReshuffleForPair(board)) {
    return cloneBoard(board);
  }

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
        const cur = candidate[r][c];
        if (cur !== null && !isFixedStone(cur)) {
          candidate[r][c] = shuffled[idx++];
        }
      }
    }
    if (hasValidMove(candidate)) {
      return candidate;
    }
  }

  // Deterministic fallback: group matching colors side by side (skipping stones)
  tiles.sort((a, b) => a.color.localeCompare(b.color));
  const candidate = cloneBoard(board);
  let idx = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const cur = candidate[r][c];
      if (cur !== null && !isFixedStone(cur)) {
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
  const stoneCoords = getFixedStoneCoords(stage);
  const stoneSet = new Set(stoneCoords.map((s) => `${s.row},${s.col}`));
  let nextId = 1;

  for (let attempt = 0; attempt < 15; attempt += 1) {
    const board: (ColorPopTile | null)[][] = [];
    for (let r = 0; r < stage.rows; r += 1) {
      const row: (ColorPopTile | null)[] = [];
      for (let c = 0; c < stage.cols; c += 1) {
        if (stoneSet.has(`${r},${c}`)) {
          row.push({ id: nextId++, color: 'red', fixed: true });
        } else {
          const color = palette[Math.floor(rng() * palette.length)];
          row.push({ id: nextId++, color });
        }
      }
      board.push(row);
    }
    if (hasValidMove(board)) {
      return board;
    }
  }

  // Guaranteed playable fallback preserving pinned fixed stones
  const board: (ColorPopTile | null)[][] = Array.from(
    { length: stage.rows },
    (_, r) =>
      Array.from({ length: stage.cols }, (_, c) =>
        stoneSet.has(`${r},${c}`)
          ? { id: nextId++, color: 'red' as ColorPopTileColor, fixed: true }
          : { id: nextId++, color: palette[(r + c) % palette.length] }
      )
  );
  // Guarantee at least one matching adjacent pair among movable tiles
  outer: for (let r = 0; r < stage.rows; r += 1) {
    for (let c = 0; c < stage.cols - 1; c += 1) {
      const a = board[r][c];
      const b = board[r][c + 1];
      if (a && b && !isFixedStone(a) && !isFixedStone(b)) {
        board[r][c + 1] = { id: nextId++, color: a.color };
        break outer;
      }
    }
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

export type ColorPopFinishReason =
  | 'OUT_OF_MOVES'
  | 'BOARD_CLEARED'
  | 'NO_MOVES_LEFT';

export interface ColorPopPostMoveResult {
  board: (ColorPopTile | null)[][];
  shuffled: boolean;
  finished: boolean;
  finishReason: ColorPopFinishReason | null;
}

/**
 * Resolves the board state immediately after a pop move while strictly
 * enforcing "one board = one stage": never spawns a brand-new full board
 * mid-stage. If no adjacent pairs remain on the current board, it tries to
 * reshuffle the remaining tiles; if that still cannot create a pair, the
 * stage ends immediately with the score earned strictly on this board.
 */
export function resolveColorPopPostMove(
  board: (ColorPopTile | null)[][],
  nextMovesLeft: number,
  rng: () => number = Math.random
): ColorPopPostMoveResult {
  if (countTiles(board) === 0) {
    return {
      board,
      shuffled: false,
      finished: true,
      finishReason: 'BOARD_CLEARED',
    };
  }

  if (nextMovesLeft <= 0) {
    return {
      board,
      shuffled: false,
      finished: true,
      finishReason: 'OUT_OF_MOVES',
    };
  }

  if (hasValidMove(board)) {
    return {
      board,
      shuffled: false,
      finished: false,
      finishReason: null,
    };
  }

  const shuffled = shuffleBoardPlayable(board, rng);
  if (hasValidMove(shuffled)) {
    return {
      board: shuffled,
      shuffled: true,
      finished: false,
      finishReason: null,
    };
  }

  return {
    board,
    shuffled: false,
    finished: true,
    finishReason: 'NO_MOVES_LEFT',
  };
}

