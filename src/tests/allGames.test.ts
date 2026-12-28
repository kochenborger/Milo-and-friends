import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyPopCluster,
  canReshuffleForPair,
  COLOR_POP_MAX_STARS,
  COLOR_POP_PALETTE,
  COLOR_POP_STAGES,
  countTiles,
  createColorPopBoard,
  findAllClusters,
  findConnectedCluster,
  findLargestCluster,
  getColorPopStarsForScore,
  hasValidMove,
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
  DEFAULT_OUTFIT,
  DEFAULT_OWNED_ITEMS,
  equipShopItem,
  FRIENDS,
  SHOP_ITEMS,
  ShopWalletState,
} from '../shared/shop';
import {
  getColorPopTotalStars,
  getMemoryTotalStars,
  getPlatformTotalStars,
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

test('Memory Match: decks include Milo, Pip, and Luna friend cards', () => {
  for (const stage of [MEMORY_STAGES[0], MEMORY_STAGES[29], MEMORY_STAGES[59]]) {
    const deck = createMemoryDeck(stage, makeSeededRng(stage.id + 7));
    const icons = new Set(deck.map((c) => c.icon));
    assert.ok(icons.has('pip'));
    assert.ok(icons.has('milo'));
    assert.ok(icons.has('luna'));
  }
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

    // Simulate greedy play to confirm targetScore is genuinely achievable
    let bestScore = 0;
    for (let trial = 0; trial < 12; trial += 1) {
      let curBoard = createColorPopBoard(stage, rng);
      let score = 0;
      for (let m = 0; m < stage.moves; m += 1) {
        if (!hasValidMove(curBoard)) {
          const shuffled = shuffleBoardPlayable(curBoard, rng);
          curBoard = hasValidMove(shuffled) ? shuffled : createColorPopBoard(stage, rng);
        }
        const bestCluster = findLargestCluster(curBoard);
        if (bestCluster.length < 2) break;
        const popped = applyPopCluster(curBoard, bestCluster);
        curBoard = popped.board;
        score += popped.scoreGain;
      }
      if (score > bestScore) bestScore = score;
    }

    assert.ok(
      bestScore >= stage.targetScore,
      `Stage ${stage.id} (${stage.name}) greedy best ${bestScore} should beat target ${stage.targetScore}`
    );
  });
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

/* ==================== 4. SHOP & SHARED OUTFITS TESTS ==================== */
test('Style Shop & Friends: catalog integrity and shared Milo/Pip/Luna outfit definitions', () => {
  assert.deepEqual(
    FRIENDS.map((f) => f.id),
    ['milo', 'pip', 'luna']
  );

  const ids = new Set<string>();
  for (const item of SHOP_ITEMS) {
    assert.equal(ids.has(item.id), false, `Duplicate shop item id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.price >= 0);
  }

  for (const [cat, key] of Object.entries(DEFAULT_OUTFIT)) {
    const found = SHOP_ITEMS.find(
      (i) => i.category === cat && i.itemKey === key
    );
    assert.ok(found, `Default outfit ${cat}=${key} must exist in SHOP_ITEMS`);
    assert.ok(
      DEFAULT_OWNED_ITEMS.includes(found.id),
      `Default outfit item ${found.id} must be owned by default`
    );
  }
});

test('Style Shop & Outfits: buying, errors, duplicate buy, equipping, and category isolation', () => {
  let wallet: ShopWalletState = {
    starBalance: 10,
    ownedItems: [...DEFAULT_OWNED_ITEMS],
    equipped: { ...DEFAULT_OUTFIT },
  };

  assert.equal(buyShopItem(wallet, 'does_not_exist').reason, 'NOT_FOUND');
  assert.equal(equipShopItem(wallet, 'does_not_exist').reason, 'NOT_FOUND');

  const tooExpensive = buyShopItem(wallet, 'hat_crown');
  assert.equal(tooExpensive.ok, false);
  assert.equal(tooExpensive.reason, 'NOT_ENOUGH_STARS');
  assert.equal(tooExpensive.state.starBalance, 10);

  const unownedEquip = equipShopItem(wallet, 'hat_sunhat');
  assert.equal(unownedEquip.ok, false);
  assert.equal(unownedEquip.reason, 'NOT_OWNED');

  const buyHat = buyShopItem(wallet, 'hat_sunhat');
  assert.equal(buyHat.ok, true);
  wallet = buyHat.state;
  assert.equal(wallet.starBalance, 6);
  assert.ok(wallet.ownedItems.includes('hat_sunhat'));
  assert.equal(wallet.equipped.hat, 'sunhat');
  assert.equal(wallet.equipped.scarf, DEFAULT_OUTFIT.scarf);
  assert.equal(wallet.equipped.outfit, DEFAULT_OUTFIT.outfit);
  assert.equal(wallet.equipped.accessory, DEFAULT_OUTFIT.accessory);

  const doubleBuy = buyShopItem(wallet, 'hat_sunhat');
  assert.equal(doubleBuy.ok, false);
  assert.equal(doubleBuy.reason, 'ALREADY_OWNED');
  assert.equal(doubleBuy.state.starBalance, 6);

  const buyOutfit = buyShopItem(wallet, 'outfit_overalls');
  assert.equal(buyOutfit.ok, true);
  wallet = buyOutfit.state;
  assert.equal(wallet.starBalance, 0);
  assert.equal(wallet.equipped.hat, 'sunhat');
  assert.equal(wallet.equipped.outfit, 'overalls');

  const swapHat = equipShopItem(wallet, 'hat_leaf');
  assert.equal(swapHat.ok, true);
  wallet = swapHat.state;
  assert.equal(wallet.equipped.hat, 'leaf');
  assert.equal(wallet.equipped.outfit, 'overalls');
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

test('Save migration: upgrades legacy 30/6/6 save and handles null/corrupt payloads safely', () => {
  const empty = migrateSaveData(null);
  assert.equal(empty.unlockedLevel, 1);
  assert.equal(empty.starBalance, 0);
  assert.deepEqual(empty.equipped, DEFAULT_OUTFIT);

  const migrated = migrateSaveData({
    unlockedLevel: 30,
    starsByLevel: { 1: 3, 2: 2, 30: 3 },
    memoryStarsByStage: { 1: 3, 6: 2 },
    colorPopStarsByStage: { 1: 2, 6: 3 },
    bestMovesByLevel: { 1: 4 },
    muted: false,
    musicMuted: true,
    locale: 'pt-BR',
  });

  assert.equal(getTotalStars(migrated), 8);
  assert.equal(getMemoryTotalStars(migrated), 5);
  assert.equal(getColorPopTotalStars(migrated), 5);
  assert.equal(getPlatformTotalStars(migrated), 18);
  assert.equal(migrated.starBalance, 18);
  assert.equal(migrated.locale, 'pt-BR');
  assert.equal(migrated.musicMuted, true);
  assert.deepEqual(migrated.equipped, DEFAULT_OUTFIT);
  assert.deepEqual(migrated.ownedItems, DEFAULT_OWNED_ITEMS);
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

    for (let id = 1; id <= 6; id++) {
      assert.ok(dict.memoryMatch.stages[id], `${locale} missing memory stage ${id}`);
      assert.ok(dict.colorPop.stages[id], `${locale} missing color pop stage ${id}`);
    }
  }
});
