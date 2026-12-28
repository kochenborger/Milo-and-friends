import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyPopCluster,
  COLOR_POP_MAX_STARS,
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
import { getStarsForMoves, LEVELS, parseLevel, TOTAL_POSSIBLE_STARS } from '../games/magic-blocks/levels';
import { findNextHintDirection, getDeadlockedBoxIds } from '../games/magic-blocks/solver';
import {
  areCardsMatching,
  canFlipCard,
  createMemoryDeck,
  findHintPairIds,
  getMemoryStarsForMoves,
  isMemoryComplete,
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
test('Magic Blocks: all 30 levels parse cleanly with matching box/target counts and valid pars', () => {
  assert.equal(LEVELS.length, 30);
  assert.equal(TOTAL_POSSIBLE_STARS, 90);

  for (const level of LEVELS) {
    const parsed = parseLevel(level);
    assert.ok(parsed.totalTargets > 0, `Level ${level.id} must have targets`);
    assert.equal(
      parsed.boxesStart.length,
      parsed.totalTargets,
      `Level ${level.id} boxes must match targets`
    );
    assert.ok(
      level.par3 <= level.par2,
      `Level ${level.id} par3 (${level.par3}) should be <= par2 (${level.par2})`
    );
    assert.equal(getStarsForMoves(level, level.par3), 3);
    assert.equal(getStarsForMoves(level, level.par2), 2);
    assert.equal(getStarsForMoves(level, level.par2 + 50), 1);

    // Deadlock check runs cleanly at start state
    const dead = getDeadlockedBoxIds(parsed, parsed.boxesStart);
    assert.equal(
      dead.size,
      0,
      `Level ${level.id} should not start with deadlocked blocks`
    );
  }
});

test('Magic Blocks: BFS solver solves starter, beach, forest, rainbow, and starlight levels', () => {
  const sampleIds = [1, 7, 13, 19, 25];
  const validDirs = new Set(['UP', 'DOWN', 'LEFT', 'RIGHT']);
  for (const id of sampleIds) {
    const level = LEVELS.find((l) => l.id === id);
    assert.ok(level, `Expected level ${id}`);
    const parsed = parseLevel(level);
    const dir = findNextHintDirection(parsed, parsed.playerStart, parsed.boxesStart);
    assert.ok(dir && validDirs.has(dir), `Level ${id} must return a valid BFS hint direction`);
  }
});

/* ==================== 2. MEMORY MATCH TESTS ==================== */
test('Memory Match: every stage creates exact pairs and validates flip/match rules', () => {
  assert.equal(MEMORY_STAGES.length, 6);
  assert.equal(MEMORY_MAX_STARS, 18);

  const rng = makeSeededRng(42);
  for (const stage of MEMORY_STAGES) {
    const deck = createMemoryDeck(stage, rng);
    assert.equal(deck.length, stage.pairs * 2);
    assert.equal(deck.length, stage.cols * stage.rows);

    // Verify every pairId appears exactly twice
    const counts = new Map<string, number>();
    for (const card of deck) {
      counts.set(card.pairId, (counts.get(card.pairId) || 0) + 1);
    }
    assert.equal(counts.size, stage.pairs);
    for (const c of counts.values()) {
      assert.equal(c, 2);
    }

    // Flipping guard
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

    // Simulate clearing all cards
    const cleared = deck.map((c) => ({ ...c, matched: true }));
    assert.equal(isMemoryComplete(cleared), true);
    assert.equal(findHintPairIds(cleared), null);
  }
});

test('Memory Match: stage 1 includes Milo, Pip, and Luna friend cards', () => {
  const deck = createMemoryDeck(MEMORY_STAGES[0], makeSeededRng(7));
  const icons = new Set(deck.map((c) => c.icon));
  assert.ok(icons.has('pip'));
  assert.ok(icons.has('milo'));
  assert.ok(icons.has('luna'));
});

/* ==================== 3. COLOR POP TESTS ==================== */
test('Color Pop: all 6 stages generate playable boards and targets are reachable', () => {
  assert.equal(COLOR_POP_STAGES.length, 6);
  assert.equal(COLOR_POP_MAX_STARS, 18);

  const rng = makeSeededRng(1234);
  for (const stage of COLOR_POP_STAGES) {
    assert.ok(stage.targetScore < stage.par2 && stage.par2 < stage.par3);
    const board = createColorPopBoard(stage, rng);
    assert.equal(board.length, stage.rows);
    assert.equal(board[0].length, stage.cols);
    assert.equal(hasValidMove(board), true, `Stage ${stage.id} must start playable`);

    // Simulate greedy play to confirm targetScore is genuinely achievable
    let bestScore = 0;
    for (let trial = 0; trial < 10; trial += 1) {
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
  }
});

test('Color Pop: cluster BFS, gravity drop, column compaction, and deadlock shuffle', () => {
  const board: (ColorPopTile | null)[][] = [
    [makeTile(1, 'red'), makeTile(2, 'blue'), makeTile(3, 'yellow')],
    [makeTile(4, 'red'), makeTile(5, 'blue'), makeTile(6, 'green')],
    [makeTile(7, 'purple'), makeTile(8, 'blue'), makeTile(9, 'red')],
  ];

  // Orthogonal cluster finds exact 3 blue tiles
  const blueCluster = findConnectedCluster(board, 0, 1);
  assert.equal(blueCluster.length, 3);
  assert.equal(scoreForClusterSize(3), 9);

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
  // Third column must now be empty because it slid left into column 1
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

  const reshuffled = shuffleBoardPlayable(deadBoard, makeSeededRng(99));
  assert.equal(countTiles(reshuffled), 4);
  assert.equal(hasValidMove(reshuffled), true);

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

  // All shop item IDs must be unique and non-negative prices
  const ids = new Set<string>();
  for (const item of SHOP_ITEMS) {
    assert.equal(ids.has(item.id), false, `Duplicate shop item id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.price >= 0);
  }

  // Every default equipped item must exist in default owned items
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

test('Style Shop & Outfits: buying, insufficient funds, duplicate buy, equipping, and category isolation', () => {
  let wallet: ShopWalletState = {
    starBalance: 10,
    ownedItems: [...DEFAULT_OWNED_ITEMS],
    equipped: { ...DEFAULT_OUTFIT },
  };

  // Cannot buy expensive item without enough stars
  const tooExpensive = buyShopItem(wallet, 'hat_crown'); // 18 stars
  assert.equal(tooExpensive.ok, false);
  assert.equal(tooExpensive.reason, 'NOT_ENOUGH_STARS');
  assert.equal(tooExpensive.state.starBalance, 10);

  // Cannot equip unowned item
  const unownedEquip = equipShopItem(wallet, 'hat_sunhat');
  assert.equal(unownedEquip.ok, false);
  assert.equal(unownedEquip.reason, 'NOT_OWNED');

  // Buy Sun Hat (4 stars) -> balance 6, owned & auto-equipped
  const buyHat = buyShopItem(wallet, 'hat_sunhat');
  assert.equal(buyHat.ok, true);
  wallet = buyHat.state;
  assert.equal(wallet.starBalance, 6);
  assert.ok(wallet.ownedItems.includes('hat_sunhat'));
  assert.equal(wallet.equipped.hat, 'sunhat');
  // Other slots untouched
  assert.equal(wallet.equipped.scarf, DEFAULT_OUTFIT.scarf);
  assert.equal(wallet.equipped.outfit, DEFAULT_OUTFIT.outfit);
  assert.equal(wallet.equipped.accessory, DEFAULT_OUTFIT.accessory);

  // Cannot buy already-owned item again
  const doubleBuy = buyShopItem(wallet, 'hat_sunhat');
  assert.equal(doubleBuy.ok, false);
  assert.equal(doubleBuy.reason, 'ALREADY_OWNED');
  assert.equal(doubleBuy.state.starBalance, 6);

  // Buy Blue Overalls (6 stars) -> balance 0, keeps Sun Hat equipped!
  const buyOutfit = buyShopItem(wallet, 'outfit_overalls');
  assert.equal(buyOutfit.ok, true);
  wallet = buyOutfit.state;
  assert.equal(wallet.starBalance, 0);
  assert.equal(wallet.equipped.hat, 'sunhat');
  assert.equal(wallet.equipped.outfit, 'overalls');

  // Swap back to free Leaf Cap while keeping Blue Overalls
  const swapHat = equipShopItem(wallet, 'hat_leaf');
  assert.equal(swapHat.ok, true);
  wallet = swapHat.state;
  assert.equal(wallet.equipped.hat, 'leaf');
  assert.equal(wallet.equipped.outfit, 'overalls');
});

/* ==================== 5. EARN-ONCE STARS & SAVE MIGRATION TESTS ==================== */
test('Earn-once star economy: never double-credits already earned stars across replays', () => {
  let balance = 0;
  let record: Record<number, number> = {};

  // First clear with 1 star -> +1
  const r1 = applyEarnOnceStars(balance, record, 1, 1);
  assert.equal(r1.delta, 1);
  assert.equal(r1.nextBalance, 1);
  balance = r1.nextBalance;
  record = r1.nextRecord;

  // Replay with same 1 star -> +0
  const r2 = applyEarnOnceStars(balance, record, 1, 1);
  assert.equal(r2.delta, 0);
  assert.equal(r2.nextBalance, 1);
  balance = r2.nextBalance;
  record = r2.nextRecord;

  // Replay with 3 stars -> only +2 difference!
  const r3 = applyEarnOnceStars(balance, record, 1, 3);
  assert.equal(r3.delta, 2);
  assert.equal(r3.nextBalance, 3);
  balance = r3.nextBalance;
  record = r3.nextRecord;

  // Replay with lower 2 stars -> +0 and preserves best 3 stars!
  const r4 = applyEarnOnceStars(balance, record, 1, 2);
  assert.equal(r4.delta, 0);
  assert.equal(r4.nextBalance, 3);
  assert.equal(r4.nextRecord[1], 3);
});

test('Save migration: legacy Magic Blocks save initializes new mini-games and wallet safely', () => {
  const migrated = migrateSaveData({
    unlockedLevel: 4,
    starsByLevel: { 1: 3, 2: 2, 3: 3 },
    bestMovesByLevel: { 1: 4 },
    muted: false,
    musicMuted: true,
  });

  assert.equal(getTotalStars(migrated), 8);
  assert.equal(getMemoryTotalStars(migrated), 0);
  assert.equal(getColorPopTotalStars(migrated), 0);
  assert.equal(getPlatformTotalStars(migrated), 8);
  assert.equal(migrated.starBalance, 8);
  assert.deepEqual(migrated.equipped, DEFAULT_OUTFIT);
  assert.deepEqual(migrated.ownedItems, DEFAULT_OWNED_ITEMS);
  assert.equal(migrated.musicMuted, true);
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

  // Saved valid locale overrides device detection
  assert.equal(resolveInitialLocale('es'), 'es');
  assert.equal(resolveInitialLocale('pt-BR'), 'pt-BR');
  assert.equal(resolveInitialLocale('en-US'), 'en-US');
  // Invalid saved value falls back to device detection (en-US in Node without navigator)
  assert.equal(resolveInitialLocale('de-DE'), 'en-US');

  // Template interpolation
  assert.equal(interpolate('Level {n} of {total}', { n: 2, total: 6 }), 'Level 2 of 6');
  assert.equal(interpolate('Hello {unknown}', { name: 'Milo' }), 'Hello {unknown}');
});

test('i18n: en-US, es, and pt-BR dictionaries have full key parity and cover all shop/game entries', () => {
  const localeIds = SUPPORTED_LOCALES.map((l) => l.id);
  assert.deepEqual(localeIds, ['en-US', 'es', 'pt-BR']);

  const baseKeys = collectKeyPaths(DICTIONARIES['en-US'] as unknown as Record<string, unknown>);
  for (const locale of localeIds) {
    const dict = DICTIONARIES[locale];
    const keys = collectKeyPaths(dict as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `Locale ${locale} must match en-US keys exactly`);

    // Ensure every shop item is translated
    for (const item of SHOP_ITEMS) {
      assert.ok(dict.shop.items[item.id]?.name, `${locale} missing shop item name: ${item.id}`);
      assert.ok(
        dict.shop.items[item.id]?.description,
        `${locale} missing shop item description: ${item.id}`
      );
    }

    // Ensure every Magic Blocks world (0..4) is translated
    for (const worldId of [0, 1, 2, 3, 4]) {
      assert.ok(dict.magicBlocks.worlds[worldId]?.name, `${locale} missing world ${worldId} name`);
      assert.ok(
        dict.magicBlocks.worlds[worldId]?.subtitle,
        `${locale} missing world ${worldId} subtitle`
      );
    }

    // Ensure every Memory Match & Color Pop stage is translated
    for (const stage of MEMORY_STAGES) {
      assert.ok(dict.memoryMatch.stages[stage.id], `${locale} missing memory stage ${stage.id}`);
    }
    for (const stage of COLOR_POP_STAGES) {
      assert.ok(dict.colorPop.stages[stage.id], `${locale} missing color pop stage ${stage.id}`);
    }
  }
});
