import { BlockVariant, LevelDef, ParsedLevel, WorldTheme } from './types';

export const WORLDS: WorldTheme[] = [
  {
    id: 0,
    name: 'Sunny Garden',
    subtitle: 'Levels 1–6',
    frameOuter: '#c98845',
    frameShadow: '#8c5823',
    frameInner: '#a86b30',
    floorLight: '#f6f2dd',
    floorDark: '#e9e4c5',
    floorGridLine: '#d8d1ab',
    accent: '#49b659',
    accentDark: '#2f8a3e',
    cardBg: '#f4fde8',
    badgeText: '#236b30',
  },
  {
    id: 1,
    name: 'Sunny Beach',
    subtitle: 'Levels 7–12',
    frameOuter: '#2d93b5',
    frameShadow: '#1b647d',
    frameInner: '#217896',
    floorLight: '#fff6d8',
    floorDark: '#f5e6ba',
    floorGridLine: '#e4d19c',
    accent: '#0ea5e9',
    accentDark: '#0284c7',
    cardBg: '#ecfbff',
    badgeText: '#075985',
  },
  {
    id: 2,
    name: 'Magic Forest',
    subtitle: 'Levels 13–18',
    frameOuter: '#8d6442',
    frameShadow: '#5e3e26',
    frameInner: '#714d31',
    floorLight: '#e8f5e0',
    floorDark: '#d5e9c8',
    floorGridLine: '#bbd7aa',
    accent: '#9353d3',
    accentDark: '#6b32a8',
    cardBg: '#f7f1ff',
    badgeText: '#581c87',
  },
  {
    id: 3,
    name: 'Rainbow Village',
    subtitle: 'Levels 19–24 · Match colors',
    frameOuter: '#e06777',
    frameShadow: '#a33c4b',
    frameInner: '#c44f5f',
    floorLight: '#fff8f0',
    floorDark: '#f5eae0',
    floorGridLine: '#e6d3c5',
    accent: '#ec4899',
    accentDark: '#be185d',
    cardBg: '#fff1f7',
    badgeText: '#9d174d',
  },
  {
    id: 4,
    name: 'Starlight Castle',
    subtitle: 'Levels 25–30 · Strategy challenge',
    frameOuter: '#4f5d96',
    frameShadow: '#2b345c',
    frameInner: '#3b4675',
    floorLight: '#eef2ff',
    floorDark: '#dce3f7',
    floorGridLine: '#c2cde8',
    accent: '#4f46e5',
    accentDark: '#3730a3',
    cardBg: '#eef2ff',
    badgeText: '#312e81',
  },
];

const BOX_VARIANTS: BlockVariant[] = ['star', 'heart', 'sun', 'flower'];

const CHAR_TO_VARIANT: Record<string, BlockVariant> = {
  a: 'star',
  A: 'star',
  b: 'heart',
  B: 'heart',
  c: 'sun',
  C: 'sun',
  d: 'flower',
  D: 'flower',
};

// Every level below has been mathematically verified solvable via BFS.
// '#' = wall, ' ' = floor, '.' = target star, '$' = block, '@' = Milo
// In colorMatch levels: A/B/C/D = colored blocks, a/b/c/d = matching target pads
export const LEVELS: LevelDef[] = [
  // WORLD 1: Sunny Garden (1–6)
  {
    id: 1,
    name: 'First Step',
    world: 0,
    optimalMoves: 2,
    par3: 4,
    par2: 8,
    map: [
      '######',
      '#    #',
      '#@$ .#',
      '#    #',
      '######',
    ],
  },
  {
    id: 2,
    name: 'Two Stars',
    world: 0,
    optimalMoves: 6,
    par3: 9,
    par2: 14,
    map: [
      '######',
      '#. $ #',
      '#  @ #',
      '#  $ #',
      '#  . #',
      '######',
    ],
  },
  {
    id: 3,
    name: 'Sunny Path',
    world: 0,
    optimalMoves: 7,
    par3: 10,
    par2: 16,
    map: [
      '######',
      '#@   #',
      '# #$ #',
      '#    #',
      '# .  #',
      '######',
    ],
  },
  {
    id: 4,
    name: 'Green Bridge',
    world: 0,
    optimalMoves: 7,
    par3: 10,
    par2: 16,
    map: [
      '########',
      '#  .   #',
      '#  #$  #',
      '#@ $ . #',
      '#  #   #',
      '########',
    ],
  },
  {
    id: 5,
    name: 'Turn the Corner',
    world: 0,
    optimalMoves: 10,
    par3: 14,
    par2: 22,
    map: [
      '#######',
      '# .   #',
      '# #$  #',
      '#  @  #',
      '#  $ .#',
      '#######',
    ],
  },
  {
    id: 6,
    name: 'Flower Maze',
    world: 0,
    optimalMoves: 17,
    par3: 22,
    par2: 32,
    map: [
      '########',
      '# .  . #',
      '#  $$  #',
      '# # @# #',
      '#      #',
      '########',
    ],
  },

  // WORLD 2: Sunny Beach (7–12)
  {
    id: 7,
    name: 'Sandcastle',
    world: 1,
    optimalMoves: 9,
    par3: 13,
    par2: 20,
    map: [
      '########',
      '#  ..  #',
      '# #$$  #',
      '#  @ $ #',
      '#  #.  #',
      '#      #',
      '########',
    ],
  },
  {
    id: 8,
    name: 'Beach Yard',
    world: 1,
    optimalMoves: 14,
    par3: 18,
    par2: 28,
    map: [
      '#######',
      '#  .  #',
      '# $@$ #',
      '#  # .#',
      '#     #',
      '#######',
    ],
  },
  {
    id: 9,
    name: 'Gentle Wave',
    world: 1,
    optimalMoves: 16,
    par3: 21,
    par2: 32,
    map: [
      '#######',
      '#  .  #',
      '# $#$ #',
      '# .@  #',
      '#  $  #',
      '#  .  #',
      '#######',
    ],
  },
  {
    id: 10,
    name: 'Bright Island',
    world: 1,
    optimalMoves: 16,
    par3: 21,
    par2: 32,
    map: [
      '########',
      '#   .  #',
      '#  #$  #',
      '#. $@  #',
      '#  $# .#',
      '#      #',
      '########',
    ],
  },
  {
    id: 11,
    name: 'Golden Shells',
    world: 1,
    optimalMoves: 21,
    par3: 26,
    par2: 38,
    map: [
      '#######',
      '# .   #',
      '#  $  #',
      '# #$# #',
      '#  @ .#',
      '#######',
    ],
  },
  {
    id: 12,
    name: 'Coral Cove',
    world: 1,
    optimalMoves: 22,
    par3: 28,
    par2: 40,
    map: [
      '########',
      '#  ..  #',
      '# #$ $ #',
      '#  @   #',
      '# #$ . #',
      '#      #',
      '########',
    ],
  },

  // WORLD 3: Magic Forest (13–18)
  {
    id: 13,
    name: 'Happy Woods',
    world: 2,
    optimalMoves: 10,
    par3: 14,
    par2: 22,
    map: [
      '########',
      '# .  . #',
      '# #$ $ #',
      '#  @   #',
      '#  $#  #',
      '#  .   #',
      '########',
    ],
  },
  {
    id: 14,
    name: 'Mushrooms',
    world: 2,
    optimalMoves: 11,
    par3: 15,
    par2: 24,
    map: [
      '########',
      '#  .   #',
      '#  $$  #',
      '#. $@ .#',
      '#  $#  #',
      '#  .   #',
      '########',
    ],
  },
  {
    id: 15,
    name: 'Green Trail',
    world: 2,
    optimalMoves: 18,
    par3: 23,
    par2: 34,
    map: [
      '########',
      '# .  . #',
      '# #$#$ #',
      '#   @  #',
      '#  $#  #',
      '#  .   #',
      '########',
    ],
  },
  {
    id: 16,
    name: 'Forest Heart',
    world: 2,
    optimalMoves: 23,
    par3: 29,
    par2: 42,
    map: [
      '#######',
      '# . . #',
      '#  $  #',
      '# $#$ #',
      '#  @  #',
      '#  .  #',
      '#######',
    ],
  },
  {
    id: 17,
    name: 'Final Treasure',
    world: 2,
    optimalMoves: 19,
    par3: 25,
    par2: 38,
    map: [
      '########',
      '# .  . #',
      '#  $$  #',
      '# #@#  #',
      '#  $$  #',
      '# .  . #',
      '########',
    ],
  },
  {
    id: 18,
    name: 'Ancient Hollow',
    world: 2,
    optimalMoves: 11,
    par3: 16,
    par2: 24,
    map: [
      '########',
      '# .  . #',
      '# $##$ #',
      '#  @   #',
      '# $  $ #',
      '# .  . #',
      '########',
    ],
  },

  // WORLD 4: Rainbow Village (19–24 · color + shape matching)
  {
    id: 19,
    name: 'Perfect Pair',
    world: 3,
    colorMatch: true,
    optimalMoves: 10,
    par3: 14,
    par2: 20,
    map: [
      '#######',
      '#a   b#',
      '#A @ B#',
      '#     #',
      '#######',
    ],
  },
  {
    id: 20,
    name: 'Color Swap',
    world: 3,
    colorMatch: true,
    optimalMoves: 14,
    par3: 18,
    par2: 26,
    map: [
      '#######',
      '#  a  #',
      '# B@A #',
      '#  b  #',
      '#     #',
      '#######',
    ],
  },
  {
    id: 21,
    name: 'Rainbow Bridge',
    world: 3,
    colorMatch: true,
    optimalMoves: 15,
    par3: 20,
    par2: 29,
    map: [
      '########',
      '#a    b#',
      '# #A B #',
      '#  @ C #',
      '#   c  #',
      '########',
    ],
  },
  {
    id: 22,
    name: 'Color Garden',
    world: 3,
    colorMatch: true,
    optimalMoves: 22,
    par3: 28,
    par2: 40,
    map: [
      '########',
      '#a  b  #',
      '# B #A #',
      '#  @   #',
      '#  C c #',
      '########',
    ],
  },
  {
    id: 23,
    name: 'Rainbow Party',
    world: 3,
    colorMatch: true,
    optimalMoves: 20,
    par3: 26,
    par2: 38,
    map: [
      '########',
      '#a  # b#',
      '# A # B#',
      '#  @   #',
      '# C # D#',
      '#c  # d#',
      '########',
    ],
  },
  {
    id: 24,
    name: 'Prism Plaza',
    world: 3,
    colorMatch: true,
    optimalMoves: 15,
    par3: 20,
    par2: 30,
    map: [
      '########',
      '#a  b  #',
      '#  #   #',
      '# A@B  #',
      '# C  D #',
      '# c  d #',
      '########',
    ],
  },

  // WORLD 5: Starlight Castle (25–30 · Strategic color + order puzzles!)
  {
    id: 25,
    name: 'Mirror Turn',
    world: 4,
    colorMatch: true,
    optimalMoves: 24,
    par3: 30,
    par2: 44,
    map: [
      '########',
      '# b  a #',
      '# A  B #',
      '#  #   #',
      '#  @Cc #',
      '########',
    ],
  },
  {
    id: 26,
    name: 'Star Arch',
    world: 4,
    colorMatch: true,
    optimalMoves: 24,
    par3: 30,
    par2: 44,
    map: [
      '########',
      '#a  b  #',
      '#  #   #',
      '# B A  #',
      '# # @# #',
      '# c  C #',
      '########',
    ],
  },
  {
    id: 27,
    name: 'Watchtower',
    world: 4,
    colorMatch: true,
    optimalMoves: 31,
    par3: 38,
    par2: 54,
    map: [
      '#######',
      '#a b c#',
      '# A#B #',
      '#  @ C#',
      '#     #',
      '#######',
    ],
  },
  {
    id: 28,
    name: 'Castle Gate',
    world: 4,
    colorMatch: true,
    optimalMoves: 30,
    par3: 37,
    par2: 52,
    map: [
      '########',
      '#a # b #',
      '# B A  #',
      '#  @ C #',
      '#  c   #',
      '########',
    ],
  },
  {
    id: 29,
    name: 'Knight Path',
    world: 4,
    colorMatch: true,
    optimalMoves: 34,
    par3: 42,
    par2: 58,
    map: [
      '########',
      '# b  a #',
      '# #  # #',
      '#  @   #',
      '# A  B #',
      '#  c C #',
      '########',
    ],
  },
  {
    id: 30,
    name: 'Royal Crown',
    world: 4,
    colorMatch: true,
    optimalMoves: 43,
    par3: 52,
    par2: 72,
    map: [
      '########',
      '#a  # b#',
      '# #B A #',
      '#  @   #',
      '#  C c #',
      '########',
    ],
  },
];

export function isBoxMatched(parsed: ParsedLevel, box: { x: number; y: number; variant: BlockVariant }): boolean {
  if (!parsed.targets[box.y]?.[box.x]) return false;
  if (!parsed.colorMatch) return true;
  return parsed.targetColors[box.y]?.[box.x] === box.variant;
}

export function parseLevel(level: LevelDef): ParsedLevel {
  const height = level.map.length;
  const width = Math.max(...level.map.map((row) => row.length));
  const walls: boolean[][] = Array.from({ length: height }, () => Array(width).fill(false));
  const targets: boolean[][] = Array.from({ length: height }, () => Array(width).fill(false));
  const targetColors: (BlockVariant | null)[][] = Array.from({ length: height }, () =>
    Array(width).fill(null)
  );
  const boxesStart: { id: number; x: number; y: number; variant: BlockVariant }[] = [];
  let playerStart = { x: 1, y: 1 };
  let totalTargets = 0;
  let boxId = 0;

  for (let y = 0; y < height; y++) {
    const row = level.map[y];
    for (let x = 0; x < width; x++) {
      const ch = row[x] ?? '#';
      if (ch === '#') {
        walls[y][x] = true;
      }
      if (ch === '.' || ch === '+' || ch === '*' || ch in CHAR_TO_VARIANT && ch === ch.toLowerCase()) {
        targets[y][x] = true;
        if (ch in CHAR_TO_VARIANT) {
          targetColors[y][x] = CHAR_TO_VARIANT[ch];
        }
        totalTargets++;
      }
      if (ch === '$' || ch === '*' || (ch in CHAR_TO_VARIANT && ch === ch.toUpperCase())) {
        const variant = ch in CHAR_TO_VARIANT ? CHAR_TO_VARIANT[ch] : BOX_VARIANTS[boxId % BOX_VARIANTS.length];
        boxesStart.push({
          id: boxId,
          x,
          y,
          variant,
        });
        boxId++;
      }
      if (ch === '@' || ch === '+') {
        playerStart = { x, y };
      }
    }
  }

  return {
    width,
    height,
    walls,
    targets,
    targetColors,
    playerStart,
    boxesStart,
    totalTargets,
    colorMatch: Boolean(level.colorMatch),
  };
}

export function getStarsForMoves(level: LevelDef, moves: number): number {
  if (moves <= level.par3) return 3;
  if (moves <= level.par2) return 2;
  return 1;
}

export const TOTAL_POSSIBLE_STARS = LEVELS.length * 3;
