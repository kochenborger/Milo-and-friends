import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyPopCluster,
  canReshuffleForPair,
  COLOR_POP_MAX_STARS,
  COLOR_POP_PALETTE,
  COLOR_POP_STAGES,
  countFixedStones,
  countTiles,
  createColorPopBoard,
  findAllClusters,
  findConnectedCluster,
  findLargestCluster,
  getColorPopStarsForScore,
  hasValidMove,
  isFixedStone,
  resolveColorPopPostMove,
  scoreForClusterSize,
  shuffleBoardPlayable,
} from '../games/color-pop/colorPopLogic';
import { ColorPopTile } from '../games/color-pop/types';
import {
  getStarsForMoves,
  isBoxMatched,
  LEVELS,
  parseLevel,
  TOTAL_POSSIBLE_STARS,
  WORLDS,
} from '../games/magic-blocks/levels';
import {
  findNextHintDirection,
  findWalkPath,
  getDeadlockedBoxIds,
  isBoxLocked,
  solveLevelOptimalMoves,
  tryStepState,
} from '../games/magic-blocks/solver';
import {
  areCardsMatching,
  canFlipCard,
  createMemoryDeck,
  findHintPairIds,
  getMemoryStarsForMoves,
  isMemoryComplete,
  MEMORY_ICON_POOL,
  MEMORY_MAX_STARS,
  MEMORY_STAGES,
} from '../games/memory-match/memoryLogic';
import { DICTIONARIES, interpolate } from '../i18n/context';
import { matchLocaleTag, resolveInitialLocale } from '../i18n/detect';
import { SUPPORTED_LOCALES } from '../i18n/types';
import {
  addRewardedStars,
  applyEarnOnceStars,
  buyShopItem,
  cloneDefaultEquippedByCharacter,
  cloneDefaultOwnedByCharacter,
  DEFAULT_OUTFIT_BY_CHARACTER,
  DEFAULT_OWNED_BY_CHARACTER,
  equipShopItem,
  FRIENDS,
  getItemsForCharacter,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  ShopWalletState,
  shouldRedirectToStyleShopOnFirstStar,
} from '../shared/shop';
import {
  createInitialGhosts,
  createStarRunMap,
  evaluateHazardHit,
  getReachableTiles,
  getWorldSpeeds,
  INVISIBILITY_DURATION_MS,
  isWallAt,
  STAR_RUN_MAPS_PER_WORLD,
  STAR_RUN_MAX_STARS,
  STAR_RUN_STAGES,
  STAR_RUN_WORLDS,
  STAR_RUN_WORLDS_COUNT,
  stepGhost,
  stepKoala,
  wrapCoordX,
} from '../games/star-run/starRunLogic';
import { StarRunEntityState } from '../games/star-run/types';
import {
  getColorPopTotalStars,
  getMemoryTotalStars,
  getPlatformTotalStars,
  getStarRunTotalStars,
  getTotalStars,
  migrateSaveData,
} from '../shared/storage';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeTile(id: number, color: ColorPopTile['color']): ColorPopTile {
  return { id, color };
}

/* ==================== 1. MAGIC BLOCKS TESTS ==================== */
test('Magic Blocks: all 60 levels and 10 worlds parse cleanly with valid pars and no start deadlocks', () => {
  assert.equal(WORLDS.length, 10);
  assert.equal(LEVELS.length, 60);
  assert.equal(TOTAL_POSSIBLE_STARS, 180);

  LEVELS.forEach((level, idx) => {
    assert.equal(level.id, idx + 1, 'Level IDs must be sequential 1..60');
    assert.ok(level.world >= 0 && level.world <= 9);

    const parsed = parseLevel(level);
    assert.ok(parsed.totalTargets > 0, `Level ${level.id} must have targets`);
    assert.equal(
      parsed.boxesStart.length,
      parsed.totalTargets,
      `Level ${level.id} boxes must match targets`
    );
    assert.ok(
      level.optimalMoves > 0 && level.optimalMoves <= level.par3,
      `Level ${level.id} optimalMoves (${level.optimalMoves}) must be <= par3 (${level.par3})`
    );
    assert.ok(
      level.par3 <= level.par2,
      `Level ${level.id} par3 (${level.par3}) should be <= par2 (${level.par2})`
    );
    assert.equal(getStarsForMoves(level, level.par3), 3);
    assert.equal(getStarsForMoves(level, level.par2), 2);
    assert.equal(getStarsForMoves(level, level.par2 + 50), 1);

    const dead = getDeadlockedBoxIds(parsed, parsed.boxesStart);
    assert.equal(
      dead.size,
      0,
      `Level ${level.id} should not start with deadlocked blocks`
    );
  });
});

test('Magic Blocks: target-lock rule prevents moving blocks once placed on matching objective', () => {
  // Classic level: push box right onto target '.', then attempt to push it further right off target
  const classicParsed = parseLevel({
    id: 901,
    name: 'Lock Test',
    world: 0,
    optimalMoves: 1,
    par3: 2,
    par2: 4,
    map: [
      '#######',
      '#@$ . #',
      '#     #',
      '#######',
    ],
  });

  // Push once right -> lands on empty floor (not locked)
  const step1 = tryStepState(classicParsed, classicParsed.playerStart, classicParsed.boxesStart, 'RIGHT');
  assert.equal(step1.moved, true);
  assert.equal(step1.pushed, true);
  assert.equal(step1.lockedNow, false);
  assert.equal(isBoxLocked(classicParsed, step1.boxes[0]), false);

  // Push right again -> lands on '.' target and locks!
  const step2 = tryStepState(classicParsed, step1.player, step1.boxes, 'RIGHT');
  assert.equal(step2.moved, true);
  assert.equal(step2.pushed, true);
  assert.equal(step2.lockedNow, true);
  assert.equal(isBoxLocked(classicParsed, step2.boxes[0]), true);
  assert.equal(isBoxMatched(classicParsed, step2.boxes[0]), true);

  // Attempt to push the locked block off the target -> BLOCKED with reason LOCKED!
  const step3 = tryStepState(classicParsed, step2.player, step2.boxes, 'RIGHT');
  assert.equal(step3.moved, false);
  assert.equal(step3.reason, 'LOCKED');
  assert.deepEqual(step3.player, step2.player);
  assert.deepEqual(step3.boxes, step2.boxes);

  // Also test colorMatch: pushing block A onto WRONG target b must NOT lock!
  const colorParsed = parseLevel({
    id: 902,
    name: 'Color Lock Test',
    world: 3,
    colorMatch: true,
    optimalMoves: 2,
    par3: 4,
    par2: 6,
    map: [
      '#######',
      '#@Ab a#',
      '#  B  #',
      '#######',
    ],
  });
  const blockA = colorParsed.boxesStart.find((b) => b.variant === 'star')!;
  const pushedWrong = tryStepState(
    colorParsed,
    colorParsed.playerStart,
    colorParsed.boxesStart,
    'RIGHT'
  );
  assert.equal(pushedWrong.moved, true);
  assert.equal(pushedWrong.lockedNow, false, 'Wrong-color target must NOT lock block');
  assert.equal(
    isBoxLocked(
      colorParsed,
      pushedWrong.boxes.find((b) => b.id === blockA.id)!
    ),
    false
  );

  // And moving block A right again OFF wrong target b is allowed!
  const pushOffWrong = tryStepState(
    colorParsed,
    pushedWrong.player,
    pushedWrong.boxes,
    'RIGHT'
  );
  assert.equal(pushOffWrong.moved, true);
  assert.equal(pushOffWrong.pushed, true);

  // Pushing into a wall returns WALL
  const wallHit = tryStepState(classicParsed, classicParsed.playerStart, classicParsed.boxesStart, 'LEFT');
  assert.equal(wallHit.moved, false);
  assert.equal(wallHit.reason, 'WALL');
});

test('Magic Blocks: all 60 levels are mathematically solvable WITH target-locking enabled', () => {
  const validDirs = new Set(['UP', 'DOWN', 'LEFT', 'RIGHT']);
  for (const level of LEVELS) {
    const parsed = parseLevel(level);
    const opt = solveLevelOptimalMoves(parsed, 180000);
    assert.ok(
      opt !== null && opt > 0,
      `Level ${level.id} (${level.name}) must be solvable under target-lock rule`
    );
    assert.equal(
      opt,
      level.optimalMoves,
      `Level ${level.id} (${level.name}) optimal moves mismatch (got ${opt}, expected ${level.optimalMoves})`
    );
    assert.ok(opt <= level.par3, `Level ${level.id} par3 must allow optimal solution`);
  }

  // Spot-check hint direction returns valid direction across all 10 worlds
  for (let world = 0; world < 10; world++) {
    const sample = LEVELS.find((l) => l.world === world)!;
    const parsed = parseLevel(sample);
    const dir = findNextHintDirection(parsed, parsed.playerStart, parsed.boxesStart);
    assert.ok(dir && validDirs.has(dir), `World ${world} sample hint must be valid`);
  }

  // Confirm Magic Blocks par3 slack monotonically tightens across worlds 0..9
  const avgSlackByWorld = Array.from({ length: 10 }, (_, w) => {
    const wl = LEVELS.filter((l) => l.world === w);
    return wl.reduce((sum, l) => sum + (l.par3 - l.optimalMoves), 0) / wl.length;
  });
  for (let w = 1; w < 10; w++) {
    assert.ok(
      avgSlackByWorld[w] <= avgSlackByWorld[w - 1],
      `World ${w} par3 slack (${avgSlackByWorld[w]}) should not exceed World ${w - 1} (${avgSlackByWorld[w - 1]})`
    );
  }
  assert.ok(avgSlackByWorld[9] < avgSlackByWorld[0], 'Late worlds must have tighter par3 slack than World 1');
});

test('Magic Blocks: findWalkPath routes around walls and locked blocks', () => {
  const parsed = parseLevel(LEVELS[0]);
  const path = findWalkPath(parsed, parsed.playerStart, parsed.boxesStart, { x: 4, y: 1 });
  assert.ok(path && path.length > 0);
  // Cannot walk onto a wall or box
  assert.equal(findWalkPath(parsed, parsed.playerStart, parsed.boxesStart, { x: 0, y: 0 }), null);
  assert.equal(
    findWalkPath(parsed, parsed.playerStart, parsed.boxesStart, {
      x: parsed.boxesStart[0].x,
      y: parsed.boxesStart[0].y,
    }),
    null
  );
  // Same tile returns null
  assert.equal(
    findWalkPath(parsed, parsed.playerStart, parsed.boxesStart, parsed.playerStart),
    null
  );
});

/* ==================== 2. MEMORY MATCH TESTS ==================== */
test('Memory Match: all 60 stages are mathematically valid with achievable 3-star goals', () => {
  assert.equal(MEMORY_STAGES.length, 60);
  assert.equal(MEMORY_MAX_STARS, 180);

  const rng = makeSeededRng(42);
  MEMORY_STAGES.forEach((stage, idx) => {
    assert.equal(stage.id, idx + 1, 'Stage IDs must be sequential 1..60');
    assert.ok(stage.pairs <= MEMORY_ICON_POOL.length, `Stage ${stage.id} exceeds icon pool`);
    assert.equal(stage.pairs * 2, stage.cols * stage.rows);
    assert.ok(
      stage.par3 >= stage.pairs,
      `Stage ${stage.id} par3 (${stage.par3}) must be >= pairs (${stage.pairs})`
    );
    assert.ok(stage.par3 < stage.par2, `Stage ${stage.id} par3 must be < par2`);

    const deck = createMemoryDeck(stage, rng);
    assert.equal(deck.length, stage.pairs * 2);

    const counts = new Map<string, number>();
    for (const card of deck) {
      counts.set(card.pairId, (counts.get(card.pairId) || 0) + 1);
    }
    assert.equal(counts.size, stage.pairs);
    for (const c of counts.values()) {
      assert.equal(c, 2);
    }

    // Flip guards
    assert.equal(canFlipCard(deck, [], deck[0].id, false), true);
    assert.equal(canFlipCard(deck, [deck[0].id], deck[0].id, false), false);
    assert.equal(canFlipCard(deck, [deck[0].id, deck[1].id], deck[2].id, false), false);
    assert.equal(canFlipCard(deck, [], deck[0].id, true), false);

    // Matching & hint logic
    const hint = findHintPairIds(deck);
    assert.ok(hint, `Stage ${stage.id} must have a hint pair`);
    assert.equal(areCardsMatching(deck, hint[0], hint[1]), true);
    assert.equal(areCardsMatching(deck, hint[0], hint[0]), false);

    const mismatched = deck.find((c) => c.pairId !== deck[0].pairId);
    assert.ok(mismatched);
    assert.equal(areCardsMatching(deck, deck[0].id, mismatched.id), false);

    // Star ratings
    assert.equal(getMemoryStarsForMoves(stage, stage.par3), 3);
    assert.equal(getMemoryStarsForMoves(stage, stage.par2), 2);
    assert.equal(getMemoryStarsForMoves(stage, stage.par2 + 10), 1);

    // Cleared deck
    const cleared = deck.map((c) => ({ ...c, matched: true }));
    assert.equal(isMemoryComplete(cleared), true);
    assert.equal(findHintPairIds(cleared), null);
  });
});

test('Memory Match: decks include Milo, Pip, and Luna friend cards and scale difficulty across worlds', () => {
  assert.equal(MEMORY_ICON_POOL.length, 15);
  for (const stage of [MEMORY_STAGES[0], MEMORY_STAGES[29], MEMORY_STAGES[59]]) {
    const deck = createMemoryDeck(stage, makeSeededRng(stage.id + 7));
    const icons = new Set(deck.map((c) => c.icon));
    assert.ok(icons.has('pip'));
    assert.ok(icons.has('milo'));
    assert.ok(icons.has('luna'));
  }
  // World 1 starts easy with peek time; World 10 scales to 5x6 (15 pairs) with no peek
  assert.equal(MEMORY_STAGES[0].cols, 3);
  assert.equal(MEMORY_STAGES[0].rows, 2);
  assert.ok(MEMORY_STAGES[0].previewMs > 0);
  assert.equal(MEMORY_STAGES[59].cols, 5);
  assert.equal(MEMORY_STAGES[59].rows, 6);
  assert.equal(MEMORY_STAGES[59].pairs, 15);
  assert.equal(MEMORY_STAGES[59].previewMs, 0);
  assert.ok(MEMORY_STAGES[59].previewMs < MEMORY_STAGES[0].previewMs);
});

/* ==================== 3. COLOR POP TESTS ==================== */
test('Color Pop: all 60 stages generate playable boards and targets are reachable', () => {
  assert.equal(COLOR_POP_STAGES.length, 60);
  assert.equal(COLOR_POP_MAX_STARS, 180);

  const rng = makeSeededRng(1234);
  COLOR_POP_STAGES.forEach((stage, idx) => {
    assert.equal(stage.id, idx + 1, 'Stage IDs must be sequential 1..60');
    assert.ok(stage.colorCount >= 2 && stage.colorCount <= COLOR_POP_PALETTE.length);
    assert.ok(
      stage.targetScore < stage.par2 && stage.par2 < stage.par3,
      `Stage ${stage.id} must satisfy targetScore < par2 < par3`
    );

    const board = createColorPopBoard(stage, rng);
    assert.equal(board.length, stage.rows);
    assert.equal(board[0].length, stage.cols);
    assert.equal(hasValidMove(board), true, `Stage ${stage.id} must start playable`);

    // Confirm hint finds the true largest playable cluster
    const hintCluster = findLargestCluster(board);
    assert.ok(hintCluster.length >= 2, `Stage ${stage.id} hint cluster must be >= 2`);
    const allClusters = findAllClusters(board);
    const maxLen = Math.max(...allClusters.map((c) => c.length));
    assert.equal(hintCluster.length, maxLen);

    // Simulate STRICT single-board greedy play (NO mid-stage board respawns!)
    let bestScore = 0;
    for (let trial = 0; trial < 12; trial += 1) {
      let curBoard = createColorPopBoard(stage, rng);
      let score = 0;
      for (let m = 0; m < stage.moves; m += 1) {
        const bestCluster = findLargestCluster(curBoard);
        if (bestCluster.length < 2) break;
        const popped = applyPopCluster(curBoard, bestCluster);
        curBoard = popped.board;
        score += popped.scoreGain;
        const post = resolveColorPopPostMove(curBoard, stage.moves - (m + 1), rng);
        curBoard = post.board;
        if (post.finished) break;
      }
      if (score > bestScore) bestScore = score;
    }

    assert.ok(
      bestScore >= stage.targetScore,
      `Stage ${stage.id} (${stage.name}) single-board greedy best ${bestScore} should beat target ${stage.targetScore}`
    );

    // Every world adds +1 fixed stone (W1=0 .. W10=9) and boards scale up progressively
    const expectedWorld = Math.floor((stage.id - 1) / 6);
    assert.equal(stage.fixedCount, expectedWorld, `Stage ${stage.id} fixedCount should match world index`);
    assert.equal(countFixedStones(board), stage.fixedCount, `Stage ${stage.id} board stone count mismatch`);
    assert.ok(stage.cols >= 6 && stage.rows >= 6, `Stage ${stage.id} should be at least 6x6`);
    if (expectedWorld >= 3) {
      assert.ok(
        stage.cols >= 7 && stage.rows >= 7,
        `World ${expectedWorld + 1} stage ${stage.id} should be at least 7x7`
      );
    }
    if (expectedWorld === 9) {
      assert.equal(stage.cols, 9);
      assert.equal(stage.rows, 8);
    }
  });

  // Verify no sharp World 1 -> World 2 par3 cliff like the previous bug
  assert.ok(
    COLOR_POP_STAGES[6].par3 >= COLOR_POP_STAGES[0].par3,
    'World 2 opening par3 should not drop below World 1 opening par3'
  );
  // Also verify every world's par3 stays in a balanced range relative to adjacent worlds
  for (let w = 0; w < 9; w += 1) {
    const curPar3 = COLOR_POP_STAGES[w * 6].par3;
    const nextPar3 = COLOR_POP_STAGES[(w + 1) * 6].par3;
    assert.ok(
      Math.abs(nextPar3 - curPar3) <= 30,
      `World ${w + 1} -> ${w + 2} par3 jump too large (${curPar3} -> ${nextPar3})`
    );
  }
});

test('Color Pop: cluster BFS, gravity drop, column compaction, singleton guard, and deadlock shuffle', () => {
  const board: (ColorPopTile | null)[][] = [
    [makeTile(1, 'red'), makeTile(2, 'blue'), makeTile(3, 'yellow')],
    [makeTile(4, 'red'), makeTile(5, 'blue'), makeTile(6, 'green')],
    [makeTile(7, 'purple'), makeTile(8, 'blue'), makeTile(9, 'red')],
  ];

  // Orthogonal cluster finds exact 3 blue tiles
  const blueCluster = findConnectedCluster(board, 0, 1);
  assert.equal(blueCluster.length, 3);
  assert.equal(scoreForClusterSize(3), 9);
  assert.equal(scoreForClusterSize(1), 0);

  // Out-of-bounds returns empty
  assert.deepEqual(findConnectedCluster(board, -1, 0), []);
  assert.deepEqual(findConnectedCluster(board, 99, 0), []);

  // Singleton cannot pop
  const single = findConnectedCluster(board, 2, 0);
  assert.equal(single.length, 1);
  const unchanged = applyPopCluster(board, single);
  assert.equal(unchanged.poppedCount, 0);
  assert.equal(unchanged.scoreGain, 0);

  // Popping entire middle blue column compacts right column left!
  const compacted = applyPopCluster(board, blueCluster);
  assert.equal(compacted.poppedCount, 3);
  assert.equal(compacted.scoreGain, 9);
  assert.equal(countTiles(compacted.board), 6);
  assert.equal(compacted.board[2][2], null);
  assert.equal(compacted.board[2][1]?.color, 'red');
  assert.equal(compacted.board[1][1]?.color, 'green');
  assert.equal(compacted.board[0][1]?.color, 'yellow');

  // Deadlock board reshuffle preserves counts and makes a valid move
  const deadBoard: (ColorPopTile | null)[][] = [
    [makeTile(10, 'red'), makeTile(11, 'blue')],
    [makeTile(12, 'blue'), makeTile(13, 'red')],
  ];
  assert.equal(hasValidMove(deadBoard), false);
  assert.equal(findAllClusters(deadBoard).length, 0);
  assert.equal(canReshuffleForPair(deadBoard), true);

  const reshuffled = shuffleBoardPlayable(deadBoard, makeSeededRng(99));
  assert.equal(countTiles(reshuffled), 4);
  assert.equal(hasValidMove(reshuffled), true);

  // Board with all unique colors cannot reshuffle into a pair
  const uniqueBoard: (ColorPopTile | null)[][] = [
    [makeTile(20, 'red'), makeTile(21, 'blue')],
    [makeTile(22, 'yellow'), makeTile(23, 'green')],
  ];
  assert.equal(canReshuffleForPair(uniqueBoard), false);

  // Star thresholds
  const s1 = COLOR_POP_STAGES[0];
  assert.equal(getColorPopStarsForScore(s1, s1.targetScore - 1), 0);
  assert.equal(getColorPopStarsForScore(s1, s1.targetScore), 1);
  assert.equal(getColorPopStarsForScore(s1, s1.par2), 2);
  assert.equal(getColorPopStarsForScore(s1, s1.par3), 3);
});

test('Color Pop: fixed stone blocks cannot be popped, block horizontal compaction, and segment gravity', () => {
  const stone: ColorPopTile = { id: 99, color: 'red', fixed: true };
  const board: (ColorPopTile | null)[][] = [
    [makeTile(1, 'yellow'), makeTile(2, 'blue'), makeTile(3, 'green')],
    [makeTile(4, 'red'), stone, makeTile(5, 'green')],
    [makeTile(6, 'red'), makeTile(7, 'purple'), makeTile(8, 'yellow')],
  ];

  // Fixed stone is never part of a pop cluster
  assert.equal(isFixedStone(stone), true);
  assert.deepEqual(findConnectedCluster(board, 1, 1), []);
  // Adjacent red tiles do not connect through stone
  const redCluster = findConnectedCluster(board, 1, 0);
  assert.equal(redCluster.length, 2);

  // Pop the two red tiles in column 0 -> yellow drops, column 0 stays empty (no horizontal compaction with stone)
  const poppedRed = applyPopCluster(board, redCluster);
  assert.equal(poppedRed.poppedCount, 2);
  assert.equal(poppedRed.board[1][1]?.fixed, true);
  assert.equal(poppedRed.board[2][0]?.color, 'yellow');
  assert.equal(countFixedStones(poppedRed.board), 1);

  // Pop two green tiles in column 2 -> column 2 becomes empty above yellow, stone stays pinned at (1,1)
  const greenCluster = findConnectedCluster(poppedRed.board, 0, 2);
  assert.equal(greenCluster.length, 2);
  const poppedGreen = applyPopCluster(poppedRed.board, greenCluster);
  assert.equal(poppedGreen.board[1][1]?.fixed, true);
  assert.equal(poppedGreen.board[2][2]?.color, 'yellow');
  assert.equal(poppedGreen.board[0][2], null);

  // Above-stone segmented gravity: stone at (1,1) must NOT drop into empty (2,1)
  const segBoard: (ColorPopTile | null)[][] = [
    [makeTile(10, 'blue'), makeTile(11, 'red')],
    [makeTile(12, 'blue'), { id: 98, color: 'red', fixed: true }],
    [makeTile(13, 'purple'), makeTile(14, 'green')],
    [makeTile(15, 'yellow'), makeTile(16, 'green')],
  ];
  const greenBot = findConnectedCluster(segBoard, 2, 1);
  assert.equal(greenBot.length, 2);
  const afterSeg = applyPopCluster(segBoard, greenBot);
  assert.equal(afterSeg.board[1][1]?.fixed, true, 'Fixed stone must stay pinned at row 1');
  assert.equal(afterSeg.board[0][1]?.color, 'red', 'Tile above stone must stay in upper segment');
  assert.equal(afterSeg.board[2][1], null, 'Lower segment below stone stays empty');
  assert.equal(afterSeg.board[3][1], null, 'Lower segment below stone stays empty');

  // Reshuffling leaves fixed stones untouched in exact same coordinate
  const deadWithStone: (ColorPopTile | null)[][] = [
    [makeTile(20, 'red'), { id: 97, color: 'blue', fixed: true }],
    [makeTile(21, 'blue'), makeTile(22, 'red')],
  ];
  const shuffled = shuffleBoardPlayable(deadWithStone, makeSeededRng(17));
  assert.equal(shuffled[0][1]?.id, 97);
  assert.equal(shuffled[0][1]?.fixed, true);
  assert.equal(countFixedStones(shuffled), 1);
});

test('Color Pop: resolveColorPopPostMove enforces one board per stage (no mid-stage respawn)', () => {
  const rng = makeSeededRng(77);

  // 1) Completely cleared board ends immediately with BOARD_CLEARED even with moves left
  const emptyBoard: (ColorPopTile | null)[][] = [
    [null, null],
    [null, null],
  ];
  const cleared = resolveColorPopPostMove(emptyBoard, 5, rng);
  assert.equal(cleared.finished, true);
  assert.equal(cleared.finishReason, 'BOARD_CLEARED');
  assert.equal(cleared.shuffled, false);
  assert.equal(countTiles(cleared.board), 0);

  // 2) Zero moves left ends with OUT_OF_MOVES while keeping current board tiles
  const playableBoard: (ColorPopTile | null)[][] = [
    [makeTile(1, 'red'), makeTile(2, 'red')],
    [makeTile(3, 'blue'), makeTile(4, 'green')],
  ];
  const outOfMoves = resolveColorPopPostMove(playableBoard, 0, rng);
  assert.equal(outOfMoves.finished, true);
  assert.equal(outOfMoves.finishReason, 'OUT_OF_MOVES');
  assert.equal(countTiles(outOfMoves.board), 4);

  // 3) Valid move remaining with moves left continues untouched
  const keepGoing = resolveColorPopPostMove(playableBoard, 3, rng);
  assert.equal(keepGoing.finished, false);
  assert.equal(keepGoing.finishReason, null);
  assert.equal(keepGoing.shuffled, false);

  // 4) Deadlocked board that CAN form a pair shuffles remaining tiles (no new full board!)
  const deadReshufflable: (ColorPopTile | null)[][] = [
    [makeTile(10, 'red'), makeTile(11, 'blue')],
    [makeTile(12, 'blue'), makeTile(13, 'red')],
  ];
  const shuffledRes = resolveColorPopPostMove(deadReshufflable, 4, rng);
  assert.equal(shuffledRes.finished, false);
  assert.equal(shuffledRes.shuffled, true);
  assert.equal(countTiles(shuffledRes.board), 4);
  assert.equal(hasValidMove(shuffledRes.board), true);

  // 5) Only unique singletons remaining ends stage immediately with NO_MOVES_LEFT (never respawns!)
  const singletons: (ColorPopTile | null)[][] = [
    [makeTile(20, 'red'), null],
    [makeTile(21, 'blue'), makeTile(22, 'green')],
  ];
  const noMoves = resolveColorPopPostMove(singletons, 6, rng);
  assert.equal(noMoves.finished, true);
  assert.equal(noMoves.finishReason, 'NO_MOVES_LEFT');
  assert.equal(noMoves.shuffled, false);
  assert.equal(countTiles(noMoves.board), 3, 'Must NOT spawn new tiles mid-stage');

  // 6) Stone-isolated same-color tiles stay unplayable -> ends cleanly instead of respawning
  const isolatedByStone: (ColorPopTile | null)[][] = [
    [makeTile(30, 'red'), { id: 90, color: 'red', fixed: true }, makeTile(31, 'red')],
  ];
  const isolatedRes = resolveColorPopPostMove(isolatedByStone, 4, rng);
  assert.equal(isolatedRes.finished, true);
  assert.equal(isolatedRes.finishReason, 'NO_MOVES_LEFT');
  assert.equal(countTiles(isolatedRes.board), 2);
  assert.equal(countFixedStones(isolatedRes.board), 1);
});

/* ==================== 4. SHOP & EXCLUSIVE OUTFITS TESTS ==================== */
test('Style Shop & Friends: 112 exclusive per-character items, costumes, and 1-star starter items', () => {
  assert.deepEqual(
    FRIENDS.map((f) => f.id),
    ['milo', 'pip', 'luna', 'koko']
  );
  assert.equal(SHOP_ITEMS.length, 112);
  assert.ok(SHOP_CATEGORIES.some((c) => c.id === 'costume'));

  const ids = new Set<string>();
  for (const item of SHOP_ITEMS) {
    assert.equal(ids.has(item.id), false, `Duplicate shop item id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.price >= 0);
  }

  for (const friend of FRIENDS) {
    const charItems = getItemsForCharacter(friend.id);
    assert.equal(charItems.length, 28, `${friend.id} should have 28 exclusive items`);

    for (const [cat, key] of Object.entries(DEFAULT_OUTFIT_BY_CHARACTER[friend.id])) {
      const found = charItems.find(
        (i) => i.category === cat && i.itemKey === key
      );
      assert.ok(found, `Default ${friend.id} outfit ${cat}=${key} must exist`);
      assert.ok(
        DEFAULT_OWNED_BY_CHARACTER[friend.id].includes(found.id),
        `Default ${friend.id} item ${found.id} must be owned by default`
      );
    }

    // Every character must offer a 1-star starter paid item in hat, scarf, outfit, and accessory
    for (const cat of ['hat', 'scarf', 'outfit', 'accessory'] as const) {
      const paid = charItems
        .filter((i) => i.category === cat && i.price > 0)
        .sort((a, b) => a.price - b.price);
      assert.ok(paid.length > 0, `${friend.id} ${cat} should have paid items`);
      assert.equal(
        paid[0].price,
        1,
        `First paid item in ${friend.id}.${cat} (${paid[0].id}) must cost 1 star`
      );
    }

    // Every character must offer at least 5 full-body costumes
    const paidCostumes = charItems.filter((i) => i.category === 'costume' && i.price > 0);
    assert.ok(paidCostumes.length >= 5, `${friend.id} should have at least 5 costumes`);
  }
});

test('Style Shop & Outfits: exclusive ownership, WRONG_CHARACTER guard, costumes, and first-star redirect', () => {
  let wallet: ShopWalletState = {
    starBalance: 20,
    ownedItemsByCharacter: cloneDefaultOwnedByCharacter(),
    equippedByCharacter: cloneDefaultEquippedByCharacter(),
  };

  assert.equal(buyShopItem(wallet, 'does_not_exist', 'milo').reason, 'NOT_FOUND');
  assert.equal(equipShopItem(wallet, 'does_not_exist', 'milo').reason, 'NOT_FOUND');

  // Cannot buy or equip another friend's exclusive item
  assert.equal(buyShopItem(wallet, 'luna_costume_witch', 'milo').reason, 'WRONG_CHARACTER');
  assert.equal(buyShopItem(wallet, 'pip_costume_wizard_costume', 'luna').reason, 'WRONG_CHARACTER');
  assert.equal(equipShopItem(wallet, 'milo_hat_leaf', 'pip').reason, 'WRONG_CHARACTER');

  // Too expensive check
  wallet = { ...wallet, starBalance: 3 };
  const tooExpensive = buyShopItem(wallet, 'milo_hat_dragon_hood', 'milo');
  assert.equal(tooExpensive.ok, false);
  assert.equal(tooExpensive.reason, 'NOT_ENOUGH_STARS');

  // Cannot equip unowned item
  assert.equal(equipShopItem(wallet, 'milo_hat_sunhat', 'milo').reason, 'NOT_OWNED');

  // Buying a costume for Milo unlocks & equips ONLY for Milo
  wallet = { ...wallet, starBalance: 10 };
  const buyWarrior = buyShopItem(wallet, 'milo_costume_warrior', 'milo');
  assert.equal(buyWarrior.ok, true);
  wallet = buyWarrior.state;
  assert.equal(wallet.starBalance, 6);
  assert.ok(wallet.ownedItemsByCharacter.milo.includes('milo_costume_warrior'));
  assert.equal(wallet.ownedItemsByCharacter.pip.includes('milo_costume_warrior'), false);
  assert.equal(wallet.ownedItemsByCharacter.luna.includes('milo_costume_warrior'), false);
  assert.equal(wallet.ownedItemsByCharacter.koko.includes('milo_costume_warrior'), false);
  assert.equal(wallet.equippedByCharacter.milo.costume, 'warrior');
  assert.equal(wallet.equippedByCharacter.pip.costume, 'none');
  assert.equal(wallet.equippedByCharacter.luna.costume, 'none');
  assert.equal(wallet.equippedByCharacter.koko.costume, 'none');

  // Duplicate buy blocked
  const doubleBuy = buyShopItem(wallet, 'milo_costume_warrior', 'milo');
  assert.equal(doubleBuy.ok, false);
  assert.equal(doubleBuy.reason, 'ALREADY_OWNED');
  assert.equal(doubleBuy.state.starBalance, 6);

  // Buying a regular hat for Milo automatically switches costume back to 'none' so the hat shows
  const buyHat = buyShopItem(wallet, 'milo_hat_sunhat', 'milo');
  assert.equal(buyHat.ok, true);
  wallet = buyHat.state;
  assert.equal(wallet.starBalance, 5);
  assert.equal(wallet.equippedByCharacter.milo.costume, 'none');
  assert.equal(wallet.equippedByCharacter.milo.hat, 'sunhat');

  // Buying witch costume for Luna only affects Luna
  const buyWitch = buyShopItem(wallet, 'luna_costume_witch', 'luna');
  assert.equal(buyWitch.ok, true);
  wallet = buyWitch.state;
  assert.equal(wallet.starBalance, 1);
  assert.equal(wallet.equippedByCharacter.luna.costume, 'witch');
  assert.equal(wallet.equippedByCharacter.milo.costume, 'none');
  assert.equal(wallet.equippedByCharacter.pip.costume, 'none');

  // First-star redirect fires strictly once when going from 0 stars -> >=1 star
  assert.equal(shouldRedirectToStyleShopOnFirstStar(0, 1, false), true);
  assert.equal(shouldRedirectToStyleShopOnFirstStar(0, 3, false), true);
  assert.equal(shouldRedirectToStyleShopOnFirstStar(0, 0, false), false);
  assert.equal(shouldRedirectToStyleShopOnFirstStar(1, 1, false), false);
  assert.equal(shouldRedirectToStyleShopOnFirstStar(0, 1, true), false);

  // Pip & Luna full buy/equip/toggle round-trip (ensuring symmetry across all 3 friends)
  let pipLunaWallet: ShopWalletState = {
    starBalance: 30,
    ownedItemsByCharacter: cloneDefaultOwnedByCharacter(),
    equippedByCharacter: cloneDefaultEquippedByCharacter(),
  };

  // Unique (character, category, itemKey) across all 112 items
  const comboKeys = new Set<string>();
  for (const item of SHOP_ITEMS) {
    const combo = `${item.character}:${item.category}:${item.itemKey}`;
    assert.equal(comboKeys.has(combo), false, `Duplicate shop combo: ${combo}`);
    comboKeys.add(combo);
  }

  const pipWizard = buyShopItem(pipLunaWallet, 'pip_costume_wizard_costume', 'pip');
  assert.equal(pipWizard.ok, true);
  pipLunaWallet = pipWizard.state;
  assert.equal(pipLunaWallet.equippedByCharacter.pip.costume, 'wizard_costume');

  const pipHat = buyShopItem(pipLunaWallet, 'pip_hat_cozy_beanie', 'pip');
  assert.equal(pipHat.ok, true);
  pipLunaWallet = pipHat.state;
  assert.equal(pipLunaWallet.equippedByCharacter.pip.costume, 'none');
  assert.equal(pipLunaWallet.equippedByCharacter.pip.hat, 'cozy_beanie');

  // Re-equip owned costume for Pip directly
  const pipReEquip = equipShopItem(pipLunaWallet, 'pip_costume_wizard_costume', 'pip');
  assert.equal(pipReEquip.ok, true);
  assert.equal(pipReEquip.state.equippedByCharacter.pip.costume, 'wizard_costume');

  // Luna starter buy + toggle costume back to 'none'
  const lunaStarter = buyShopItem(pipLunaWallet, 'luna_hat_daisy_crown', 'luna');
  assert.equal(lunaStarter.ok, true);
  pipLunaWallet = lunaStarter.state;
  const lunaFairy = buyShopItem(pipLunaWallet, 'luna_costume_fairy', 'luna');
  assert.equal(lunaFairy.ok, true);
  pipLunaWallet = lunaFairy.state;
  assert.equal(pipLunaWallet.equippedByCharacter.luna.costume, 'fairy');
  const lunaUnequipCostume = equipShopItem(pipLunaWallet, 'luna_costume_none', 'luna');
  assert.equal(lunaUnequipCostume.ok, true);
  assert.equal(lunaUnequipCostume.state.equippedByCharacter.luna.costume, 'none');
  assert.equal(lunaUnequipCostume.state.equippedByCharacter.luna.hat, 'daisy_crown');

  // Koko exclusive wardrobe isolation + buy/equip/toggle round-trip
  assert.equal(buyShopItem(pipLunaWallet, 'koko_costume_explorer', 'milo').reason, 'WRONG_CHARACTER');
  assert.equal(equipShopItem(pipLunaWallet, 'koko_hat_bush_hat', 'luna').reason, 'WRONG_CHARACTER');
  const kokoExplorer = buyShopItem(pipLunaWallet, 'koko_costume_explorer', 'koko');
  assert.equal(kokoExplorer.ok, true);
  pipLunaWallet = kokoExplorer.state;
  assert.equal(pipLunaWallet.equippedByCharacter.koko.costume, 'explorer');
  assert.equal(pipLunaWallet.ownedItemsByCharacter.milo.includes('koko_costume_explorer'), false);
  assert.equal(pipLunaWallet.ownedItemsByCharacter.pip.includes('koko_costume_explorer'), false);
  assert.equal(pipLunaWallet.ownedItemsByCharacter.luna.includes('koko_costume_explorer'), false);

  const kokoBushHat = buyShopItem(pipLunaWallet, 'koko_hat_bush_hat', 'koko');
  assert.equal(kokoBushHat.ok, true);
  pipLunaWallet = kokoBushHat.state;
  assert.equal(pipLunaWallet.equippedByCharacter.koko.costume, 'none');
  assert.equal(pipLunaWallet.equippedByCharacter.koko.hat, 'bush_hat');

  const kokoReEquip = equipShopItem(pipLunaWallet, 'koko_costume_explorer', 'koko');
  assert.equal(kokoReEquip.ok, true);
  assert.equal(kokoReEquip.state.equippedByCharacter.koko.costume, 'explorer');
});

/* ==================== 5. EARN-ONCE STARS & SAVE MIGRATION TESTS ==================== */
test('Earn-once star economy: never double-credits and clamps invalid star counts', () => {
  let balance = 0;
  let record: Record<number, number> = {};

  const r1 = applyEarnOnceStars(balance, record, 1, 1);
  assert.equal(r1.delta, 1);
  assert.equal(r1.nextBalance, 1);
  balance = r1.nextBalance;
  record = r1.nextRecord;

  const r2 = applyEarnOnceStars(balance, record, 1, 1);
  assert.equal(r2.delta, 0);
  assert.equal(r2.nextBalance, 1);

  const r3 = applyEarnOnceStars(balance, record, 1, 3);
  assert.equal(r3.delta, 2);
  assert.equal(r3.nextBalance, 3);
  balance = r3.nextBalance;
  record = r3.nextRecord;

  const r4 = applyEarnOnceStars(balance, record, 1, 2);
  assert.equal(r4.delta, 0);
  assert.equal(r4.nextBalance, 3);
  assert.equal(r4.nextRecord[1], 3);

  // Clamping out-of-range stars
  const rNeg = applyEarnOnceStars(3, record, 2, -5);
  assert.equal(rNeg.delta, 0);
  assert.equal(rNeg.nextRecord[2], 0);
  const rHigh = applyEarnOnceStars(3, record, 2, 99);
  assert.equal(rHigh.delta, 3);
  assert.equal(rHigh.nextRecord[2], 3);
});

test('Save migration: upgrades legacy save to exclusive wardrobes without leaking Milo items to Pip/Luna', () => {
  const empty = migrateSaveData(null);
  assert.equal(empty.unlockedLevel, 1);
  assert.equal(empty.starBalance, 0);
  assert.equal(empty.firstStarShopRedirectDone, false);
  assert.deepEqual(empty.equippedByCharacter, DEFAULT_OUTFIT_BY_CHARACTER);

  const migrated = migrateSaveData({
    unlockedLevel: 30,
    starsByLevel: { 1: 3, 2: 2, 30: 3 },
    memoryStarsByStage: { 1: 3, 6: 2 },
    colorPopStarsByStage: { 1: 2, 6: 3 },
    bestMovesByLevel: { 1: 4 },
    muted: false,
    musicMuted: true,
    locale: 'pt-BR',
    ownedItems: ['hat_leaf', 'hat_sunhat', 'outfit_overalls'],
    equipped: { hat: 'sunhat', outfit: 'overalls' },
  });

  assert.equal(getTotalStars(migrated), 8);
  assert.equal(getMemoryTotalStars(migrated), 5);
  assert.equal(getColorPopTotalStars(migrated), 5);
  assert.equal(getStarRunTotalStars(migrated), 0);
  assert.equal(getPlatformTotalStars(migrated), 18);
  assert.equal(migrated.starBalance, 18);
  assert.equal(migrated.firstStarShopRedirectDone, true);
  assert.equal(migrated.locale, 'pt-BR');
  assert.equal(migrated.musicMuted, true);
  assert.ok(migrated.ownedItemsByCharacter.milo.includes('milo_hat_sunhat'));
  assert.ok(migrated.ownedItemsByCharacter.milo.includes('milo_outfit_overalls'));
  assert.equal(migrated.ownedItemsByCharacter.pip.includes('milo_hat_sunhat'), false);
  assert.equal(migrated.ownedItemsByCharacter.luna.includes('milo_hat_sunhat'), false);
  assert.equal(migrated.ownedItemsByCharacter.koko.includes('milo_hat_sunhat'), false);
  assert.equal(migrated.equippedByCharacter.milo.hat, 'sunhat');
  assert.equal(migrated.equippedByCharacter.milo.outfit, 'overalls');
  assert.deepEqual(migrated.equippedByCharacter.pip, DEFAULT_OUTFIT_BY_CHARACTER.pip);
  assert.deepEqual(migrated.equippedByCharacter.luna, DEFAULT_OUTFIT_BY_CHARACTER.luna);
  assert.deepEqual(migrated.equippedByCharacter.koko, DEFAULT_OUTFIT_BY_CHARACTER.koko);

  // Tampered save: unowned/cross-character items & invalid values must be sanitized out
  const tampered = migrateSaveData({
    unlockedLevel: -5,
    starBalance: -99,
    starsByLevel: { 1: 2 },
    starRunStarsByStage: { 1: 1, 2: 5 },
    locale: 'xx-ZZ' as never,
    ownedItemsByCharacter: {
      milo: ['luna_costume_witch', 'invalid_item_id'],
      pip: ['milo_costume_warrior'],
      luna: ['pip_hat_acorn_cap'],
      koko: ['milo_costume_warrior'],
    },
    equippedByCharacter: {
      milo: { hat: 'dragon_hood', scarf: 'orange', outfit: 'overalls', costume: 'warrior', accessory: 'none' },
      pip: { hat: 'cozy_beanie', scarf: 'autumn_scarf', outfit: 'none', costume: 'wizard_costume', accessory: 'none' },
      luna: { hat: 'not_real' as never, scarf: 'berry_scarf', outfit: 'none', costume: 'witch', accessory: 'none' },
      koko: { hat: 'bush_hat', scarf: 'eucalyptus_scarf', outfit: 'none', costume: 'explorer', accessory: 'none' },
    },
  });
  assert.equal(tampered.unlockedLevel, 1);
  assert.equal(tampered.starBalance, 4);
  assert.equal(getStarRunTotalStars(tampered), 2);
  assert.equal(tampered.locale, undefined);
  assert.equal(tampered.ownedItemsByCharacter.milo.includes('luna_costume_witch'), false);
  assert.equal(tampered.ownedItemsByCharacter.milo.includes('invalid_item_id'), false);
  assert.equal(tampered.ownedItemsByCharacter.pip.includes('milo_costume_warrior'), false);
  assert.equal(tampered.ownedItemsByCharacter.luna.includes('pip_hat_acorn_cap'), false);
  assert.equal(tampered.ownedItemsByCharacter.koko.includes('milo_costume_warrior'), false);
  assert.deepEqual(tampered.equippedByCharacter.milo, DEFAULT_OUTFIT_BY_CHARACTER.milo);
  assert.deepEqual(tampered.equippedByCharacter.pip, DEFAULT_OUTFIT_BY_CHARACTER.pip);
  assert.deepEqual(tampered.equippedByCharacter.luna, DEFAULT_OUTFIT_BY_CHARACTER.luna);
  assert.deepEqual(tampered.equippedByCharacter.koko, DEFAULT_OUTFIT_BY_CHARACTER.koko);
});

test('Rewarded video stars: adds +1 star safely without affecting stage records', () => {
  assert.equal(addRewardedStars(0), 1);
  assert.equal(addRewardedStars(5, 1), 6);
  assert.equal(addRewardedStars(5, 0), 5);
  assert.equal(addRewardedStars(5, -2), 5);
  assert.equal(addRewardedStars(-3, 1), 1);
  assert.equal(addRewardedStars(4.9, 1.8), 5);
});

/* ==================== 6. I18N & LOCALE TESTS ==================== */
function collectKeyPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeyPaths(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

test('i18n: locale matching, resolution, and interpolation work properly', () => {
  assert.equal(matchLocaleTag('pt-BR'), 'pt-BR');
  assert.equal(matchLocaleTag('pt-PT'), 'pt-BR');
  assert.equal(matchLocaleTag('pt'), 'pt-BR');
  assert.equal(matchLocaleTag('es-MX'), 'es');
  assert.equal(matchLocaleTag('es-ES'), 'es');
  assert.equal(matchLocaleTag('en-GB'), 'en-US');
  assert.equal(matchLocaleTag('en-US'), 'en-US');
  assert.equal(matchLocaleTag('fr-FR'), 'en-US');
  assert.equal(matchLocaleTag(undefined), 'en-US');

  assert.equal(resolveInitialLocale('es'), 'es');
  assert.equal(resolveInitialLocale('pt-BR'), 'pt-BR');
  assert.equal(resolveInitialLocale('en-US'), 'en-US');
  assert.equal(resolveInitialLocale('de-DE'), 'en-US');

  assert.equal(interpolate('Level {n} of {total}', { n: 2, total: 60 }), 'Level 2 of 60');
  assert.equal(interpolate('Hello {unknown}', { name: 'Milo' }), 'Hello {unknown}');
});

test('i18n: en-US, es, and pt-BR dictionaries have full parity for all 10 worlds, 10 chapters, shop, and hints', () => {
  const localeIds = SUPPORTED_LOCALES.map((l) => l.id);
  assert.deepEqual(localeIds, ['en-US', 'es', 'pt-BR']);

  const baseKeys = collectKeyPaths(DICTIONARIES['en-US'] as unknown as Record<string, unknown>);
  for (const locale of localeIds) {
    const dict = DICTIONARIES[locale];
    const keys = collectKeyPaths(dict as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `Locale ${locale} must match en-US keys exactly`);

    assert.ok(dict.magicBlocks.lockedBlockHint.length > 0);
    assert.ok(dict.colorPop.hintTapPrompt.includes('{count}'));
    assert.ok(dict.colorPop.hintTapPrompt.includes('{points}'));

    for (const item of SHOP_ITEMS) {
      assert.ok(dict.shop.items[item.id]?.name, `${locale} missing shop item name: ${item.id}`);
      assert.ok(
        dict.shop.items[item.id]?.description,
        `${locale} missing shop item description: ${item.id}`
      );
    }

    for (let id = 0; id < 10; id++) {
      assert.ok(dict.magicBlocks.worlds[id]?.name, `${locale} missing world ${id} name`);
      assert.ok(dict.magicBlocks.worlds[id]?.subtitle, `${locale} missing world ${id} subtitle`);
      assert.ok(dict.memoryMatch.chapters[id], `${locale} missing memory chapter ${id}`);
      assert.ok(dict.colorPop.chapters[id], `${locale} missing color pop chapter ${id}`);
    }

    for (let id = 0; id < 20; id++) {
      assert.ok(dict.starRun.worlds[id], `${locale} missing star run world ${id}`);
    }

    for (let id = 1; id <= 6; id++) {
      assert.ok(dict.memoryMatch.stages[id], `${locale} missing memory stage ${id}`);
      assert.ok(dict.colorPop.stages[id], `${locale} missing color pop stage ${id}`);
    }
  }
});

/* ==================== 7. STAR RUN (KOKO) TESTS ==================== */
test('Star Run: 20 worlds x 6 maps = 120 maps with exact ghost, tunnel, speed, power-up, and bomb progression', () => {
  assert.equal(STAR_RUN_WORLDS_COUNT, 20);
  assert.equal(STAR_RUN_MAPS_PER_WORLD, 6);
  assert.equal(STAR_RUN_WORLDS.length, 20);
  assert.equal(STAR_RUN_STAGES.length, 120);
  assert.equal(STAR_RUN_MAX_STARS, 120);
  assert.equal(INVISIBILITY_DURATION_MS, 10_000);

  // Speed sits at a comfortable default pace and bumps clearly at W6 (Space) and W7 (Kitchen)
  const w1 = getWorldSpeeds(0);
  const w5 = getWorldSpeeds(4);
  const w6 = getWorldSpeeds(5);
  const w7 = getWorldSpeeds(6);
  assert.ok(w1.koalaSpeed >= 4.0 && w1.koalaSpeed <= 5.0, 'World 1 koala should start at comfortable pace (4.0–5.0)');
  assert.ok(w1.ghostSpeed >= 2.4 && w1.ghostSpeed <= 3.2, 'World 1 ghosts should start at comfortable pace (2.4–3.2)');
  assert.ok(w6.koalaSpeed > w5.koalaSpeed, 'World 6 koala must be faster than World 5');
  assert.ok(w6.ghostSpeed > w5.ghostSpeed, 'World 6 ghosts must be faster than World 5');
  assert.ok(w7.koalaSpeed > w6.koalaSpeed, 'World 7 koala must be faster than World 6');
  assert.ok(w7.ghostSpeed > w6.ghostSpeed, 'World 7 ghosts must be faster than World 6');
  for (let w = 0; w < STAR_RUN_WORLDS_COUNT; w += 1) {
    const sp = getWorldSpeeds(w);
    assert.ok(sp.koalaSpeed > sp.ghostSpeed, `World ${w + 1} Koko must outrun ghosts`);
  }

  STAR_RUN_STAGES.forEach((stage, idx) => {
    assert.equal(stage.id, idx + 1, 'Stage IDs must be sequential 1..120');
    const worldNum = stage.world + 1;
    const expectedGhosts = worldNum <= 5 ? worldNum : 6;
    const expectedTunnels = worldNum >= 6;
    const expectedHazards = worldNum >= 8 ? worldNum - 7 : 0;

    assert.equal(stage.ghostCount, expectedGhosts, `World ${worldNum} ghost count mismatch`);
    assert.equal(stage.hasTunnels, expectedTunnels, `World ${worldNum} tunnel flag mismatch`);
    assert.equal(stage.powerCount, expectedHazards, `World ${worldNum} powerCount mismatch`);
    assert.equal(stage.bombCount, expectedHazards, `World ${worldNum} bombCount mismatch`);

    const map = createStarRunMap(stage);
    assert.equal(map.ghostSpawns.length, expectedGhosts, `Stage ${stage.id} ghostSpawns mismatch`);
    assert.equal(map.powers.length, expectedHazards, `Stage ${stage.id} powers mismatch`);
    assert.equal(map.bombs.length, expectedHazards, `Stage ${stage.id} bombs mismatch`);
    assert.ok(map.stars.length > 0, `Stage ${stage.id} must contain collectible stars`);
    assert.equal(isWallAt(map, map.koalaSpawn.x, map.koalaSpawn.y), false);

    // Reachability check via BFS ensures every star and power-up is collectible
    const reachableSet = new Set(
      getReachableTiles(map, map.koalaSpawn).map((c) => `${c.x},${c.y}`)
    );
    for (const s of map.stars) {
      assert.ok(reachableSet.has(`${s.x},${s.y}`), `Stage ${stage.id} star (${s.x},${s.y}) unreachable`);
    }
    for (const p of map.powers) {
      assert.ok(reachableSet.has(`${p.x},${p.y}`), `Stage ${stage.id} power (${p.x},${p.y}) unreachable`);
    }

    // Safe spawn distance from ghosts and bombs
    for (const g of map.ghostSpawns) {
      const dist = Math.abs(g.x - map.koalaSpawn.x) + Math.abs(g.y - map.koalaSpawn.y);
      assert.ok(dist >= 3, `Stage ${stage.id} ghost spawned too close to Koko`);
    }
    for (const b of map.bombs) {
      const dist = Math.abs(b.x - map.koalaSpawn.x) + Math.abs(b.y - map.koalaSpawn.y);
      assert.ok(dist >= 2, `Stage ${stage.id} bomb spawned too close to Koko`);
    }

    // Edge wrap tunnel openings match hasTunnels strictly
    if (expectedTunnels) {
      assert.deepEqual(map.tunnelRows, [5]);
      assert.equal(isWallAt(map, 0, 5), false);
      assert.equal(isWallAt(map, map.cols - 1, 5), false);
    } else {
      assert.deepEqual(map.tunnelRows, []);
      assert.equal(isWallAt(map, 0, 5), true);
      assert.equal(isWallAt(map, map.cols - 1, 5), true);
    }
  });
});

test('Star Run: movement stops at walls, tunnels wrap on W6+, ghosts roam freely, and invisibility shields ghosts & bombs', () => {
  // Tunnel wrap helper
  assert.equal(wrapCoordX(-0.6, 5, 15, [5]), 14.5);
  assert.equal(wrapCoordX(14.6, 5, 15, [5]), -0.5);
  assert.equal(wrapCoordX(-0.6, 5, 15, []), 0);
  assert.equal(wrapCoordX(14.6, 5, 15, []), 14);

  // Koko stops cleanly at a wall (bottom edge row 9 -> moving DOWN hits row 10 wall)
  const w1Map = createStarRunMap(STAR_RUN_STAGES[0]);
  let koala: StarRunEntityState = {
    x: w1Map.koalaSpawn.x,
    y: w1Map.koalaSpawn.y,
    dir: 'DOWN',
    queuedDir: 'DOWN',
    moving: true,
    runPhase: 0,
  };
  for (let i = 0; i < 20; i += 1) {
    koala = stepKoala(w1Map, koala, 0.04);
  }
  assert.equal(koala.moving, false, 'Koko must stop when running into a wall');
  assert.equal(isWallAt(w1Map, Math.round(koala.x), Math.round(koala.y)), false);

  // Ghosts on W8 roam continuously for many ticks without ever entering a wall
  const w8Map = createStarRunMap(STAR_RUN_STAGES[42]); // W8 map 1
  const rng = makeSeededRng(2026);
  let ghosts = createInitialGhosts(w8Map);
  assert.equal(ghosts.length, 6);
  for (let step = 0; step < 120; step += 1) {
    ghosts = ghosts.map((g) => stepGhost(w8Map, g, w8Map.koalaSpawn, 0.04, rng));
    for (const g of ghosts) {
      const gx = Math.round(g.x);
      const gy = Math.round(g.y);
      if (gx >= 0 && gx < w8Map.cols && gy >= 0 && gy < w8Map.rows) {
        assert.equal(isWallAt(w8Map, gx, gy), false, `Ghost entered wall at (${gx},${gy})`);
      }
    }
  }

  // Invisibility protects Koko from both ghosts and bombs for 10s
  const koalaPos = { x: 5, y: 5 };
  assert.equal(evaluateHazardHit(koalaPos, [{ x: 5.1, y: 5 }], [], 0), 'GHOST');
  assert.equal(evaluateHazardHit(koalaPos, [], [{ x: 5.1, y: 5 }], 0), 'BOMB');
  assert.equal(evaluateHazardHit(koalaPos, [{ x: 5.1, y: 5 }], [{ x: 5.1, y: 5 }], 10_000), null);
  assert.equal(evaluateHazardHit(koalaPos, [{ x: 5.1, y: 5 }], [{ x: 5.1, y: 5 }], 1), null);
  assert.equal(evaluateHazardHit(koalaPos, [{ x: 9, y: 9 }], [{ x: 1, y: 1 }], 0), null);
});
