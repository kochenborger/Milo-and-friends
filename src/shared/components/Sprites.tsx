import React from 'react';
import { ColorPopTileColor } from '../../games/color-pop/types';
import { BlockVariant, Direction, WorldId } from '../../games/magic-blocks/types';
import { MemoryCardIcon } from '../../games/memory-match/types';
import { DEFAULT_OUTFIT } from '../shop';
import { CharacterId, MiloOutfit, ShopItem } from '../types';

import { ShopItemArt } from './ShopItemArt';
import { StorybookFriend } from './StorybookFriend';

export { ShopItemArt };

/**
 * Milo (bunny), Pip (fox), Luna (kitten), and Koko (koala) rendered via the upgraded
 * StorybookFriend illustration engine with live combinable outfits and running animation.
 */
export const PlayerSprite: React.FC<{
  character?: CharacterId;
  facing: Direction;
  pushing: boolean;
  celebrating: boolean;
  running?: boolean;
  runPhase?: number;
  outfit?: MiloOutfit;
}> = ({
  character = 'milo',
  facing,
  pushing,
  celebrating,
  running = false,
  runPhase = 0,
  outfit = DEFAULT_OUTFIT,
}) => (
  <StorybookFriend
    character={character}
    facing={facing}
    pushing={pushing}
    celebrating={celebrating}
    running={running}
    runPhase={runPhase}
    outfit={outfit}
  />
);

/**
 * Zoomed-in crisp artwork medallion for a single shop item inside the Style Shop grid.
 */
export const ShopItemPreview: React.FC<{
  item: ShopItem;
  baseOutfit: MiloOutfit;
  character?: CharacterId;
}> = ({ item, character = 'milo' }) => (
  <div className="h-20 w-20 sm:h-24 sm:w-24">
    <ShopItemArt item={item} character={character} />
  </div>
);

const BLOCK_PALETTES: Record<
  BlockVariant,
  {
    top: string;
    side: string;
    rim: string;
    stroke: string;
    symbol: string;
    highlight: string;
  }
> = {
  star: {
    top: '#ff6b57',
    side: '#c94332',
    rim: '#ff9685',
    stroke: '#7d2116',
    symbol: '#fff1d6',
    highlight: '#ffd4cc',
  },
  heart: {
    top: '#38a7f0',
    side: '#1c74b0',
    rim: '#73c7ff',
    stroke: '#104469',
    symbol: '#eef9ff',
    highlight: '#bae6ff',
  },
  sun: {
    top: '#fbbf24',
    side: '#cc8808',
    rim: '#fde074',
    stroke: '#7c4f00',
    symbol: '#fff9df',
    highlight: '#fef0a8',
  },
  flower: {
    top: '#a86bf5',
    side: '#763bc2',
    rim: '#c79dff',
    stroke: '#461d7a',
    symbol: '#f9f2ff',
    highlight: '#e2ccff',
  },
};

/**
 * Tactile wooden toy block with distinct geometric icon per variant
 * (great for color-blind accessibility). Glows gold-emerald when on a target!
 */
export const BlockSprite: React.FC<{
  variant: BlockVariant;
  onTarget: boolean;
  deadlocked: boolean;
}> = ({ variant, onTarget, deadlocked }) => {
  const palette = onTarget
    ? {
        top: '#35c97a',
        side: '#1f8f53',
        rim: '#7deba9',
        stroke: '#125933',
        symbol: '#fff275',
        highlight: '#bdf8d3',
      }
    : BLOCK_PALETTES[variant];

  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-full w-full drop-shadow-[0_4px_4px_rgba(40,30,10,0.28)] ${
        deadlocked ? 'animate-deadlock-wobble' : ''
      }`}
      aria-hidden="true"
    >
      {/* Shadow base */}
      <rect
        x="10"
        y="78"
        width="80"
        height="16"
        rx="10"
        fill="rgba(42, 30, 12, 0.25)"
      />

      {/* Lower 3D toy block thickness */}
      <rect
        x="10"
        y="22"
        width="80"
        height="68"
        rx="16"
        fill={palette.side}
        stroke={palette.stroke}
        strokeWidth="4"
      />

      {/* Top face */}
      <rect
        x="10"
        y="10"
        width="80"
        height="68"
        rx="16"
        fill={palette.top}
        stroke={palette.stroke}
        strokeWidth="4"
      />

      {/* Inner beveled rim */}
      <rect
        x="17"
        y="17"
        width="66"
        height="54"
        rx="11"
        fill="none"
        stroke={palette.rim}
        strokeWidth="4"
        opacity="0.72"
      />

      {/* Glossy highlight pill */}
      <rect
        x="22"
        y="20"
        width="26"
        height="7"
        rx="3.5"
        fill={palette.highlight}
        opacity="0.6"
      />

      {/* Center shape / matched golden star */}
      {onTarget ? (
        <g>
          <path
            d="M50 25 L56.8 39.2 L72.5 41.2 L61 52 L63.9 67.5 L50 59.8 L36.1 67.5 L39 52 L27.5 41.2 L43.2 39.2 Z"
            fill="#ffe042"
            stroke="#8f5d00"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="46" cy="40" r="2.2" fill="#fffdf0" opacity="0.85" />
          {/* Golden lock badge corner — shows block is safely locked on target */}
          <circle
            cx="76"
            cy="23"
            r="14"
            fill="#fef08a"
            stroke="#8f5d00"
            strokeWidth="3"
          />
          <path
            d="M71 22 V19 A5 5 0 0 1 81 19 V22"
            fill="none"
            stroke="#713f12"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect
            x="68.5"
            y="21.5"
            width="15"
            height="11"
            rx="3"
            fill="#15803d"
            stroke="#052e16"
            strokeWidth="2"
          />
          <circle cx="76" cy="26.5" r="1.9" fill="#fef08a" />
        </g>
      ) : variant === 'star' ? (
        <path
          d="M50 26 L56 38.5 L70 40.3 L59.8 49.8 L62.4 63.5 L50 56.8 L37.6 63.5 L40.2 49.8 L30 40.3 L44 38.5 Z"
          fill={palette.symbol}
          stroke={palette.stroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : variant === 'heart' ? (
        <path
          d="M50 62 C33 50 30 39 36.5 32.5 C42 27 47.5 30 50 35 C52.5 30 58 27 63.5 32.5 C70 39 67 50 50 62 Z"
          fill={palette.symbol}
          stroke={palette.stroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : variant === 'sun' ? (
        <g>
          <circle
            cx="50"
            cy="44"
            r="11.5"
            fill={palette.symbol}
            stroke={palette.stroke}
            strokeWidth="2.8"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="47.5"
              y="24"
              width="5"
              height="6"
              rx="2.5"
              fill={palette.symbol}
              stroke={palette.stroke}
              strokeWidth="1.8"
              transform={`rotate(${deg} 50 44)`}
            />
          ))}
        </g>
      ) : (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx="50"
              cy="32"
              r="7.2"
              fill={palette.symbol}
              stroke={palette.stroke}
              strokeWidth="2.4"
              transform={`rotate(${deg} 50 44)`}
            />
          ))}
          <circle cx="50" cy="44" r="6" fill="#fde047" stroke={palette.stroke} strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
};

/**
 * Glowing star pad embedded on the grid where blocks belong.
 * In World 4 (Vila Arco-Íris), renders matching color + geometric icon!
 */
export const TargetPadSprite: React.FC<{ matchColor?: BlockVariant | null }> = ({
  matchColor,
}) => {
  if (matchColor) {
    const p = BLOCK_PALETTES[matchColor];
    return (
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full animate-target-pulse"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="38"
          fill={`${p.top}38`}
          stroke={p.side}
          strokeWidth="5"
          strokeDasharray="10 7"
        />
        {matchColor === 'star' ? (
          <path
            d="M50 28 L56 40.5 L70 42.3 L59.8 51.8 L62.4 65.5 L50 58.8 L37.6 65.5 L40.2 51.8 L30 42.3 L44 40.5 Z"
            fill={p.top}
            stroke={p.stroke}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ) : matchColor === 'heart' ? (
          <path
            d="M50 67 C33 55 30 44 36.5 37.5 C42 32 47.5 35 50 40 C52.5 35 58 32 63.5 37.5 C70 44 67 55 50 67 Z"
            fill={p.top}
            stroke={p.stroke}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ) : matchColor === 'sun' ? (
          <g>
            <circle cx="50" cy="50" r="12" fill={p.top} stroke={p.stroke} strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="47.5"
                y="29"
                width="5"
                height="6"
                rx="2.5"
                fill={p.top}
                stroke={p.stroke}
                strokeWidth="1.8"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
        ) : (
          <g>
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle
                key={deg}
                cx="50"
                cy="37"
                r="7.5"
                fill={p.top}
                stroke={p.stroke}
                strokeWidth="2.4"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="6" fill="#fde047" stroke={p.stroke} strokeWidth="2.2" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full animate-target-pulse"
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="36"
        fill="rgba(251, 191, 36, 0.24)"
        stroke="#d97706"
        strokeWidth="4.5"
        strokeDasharray="10 7"
      />
      <path
        d="M50 26 L56.8 40.2 L72 42.2 L61 52.8 L63.6 68 L50 60.6 L36.4 68 L39 52.8 L28 42.2 L43.2 40.2 Z"
        fill="#fde047"
        stroke="#b45309"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="42" r="2.2" fill="#ffffff" opacity="0.85" />
    </svg>
  );
};

/**
 * World-themed wall obstacles:
 *  0 (Sunny Garden): lush leafy bush hedge with tiny white daisies
 *  1 (Sunny Beach): rounded warm coastal sand-rock with coral shell
 *  2 (Magic Forest): cozy mossy wood log stump with red spotted mushroom
 *  3 (Rainbow Village): cheerful painted pastel brick block
 *  4 (Starlight Castle): royal stone castle block with golden arched window
 */
export const WallSprite: React.FC<{ world: WorldId; seed: number }> = ({
  world,
  seed,
}) => {
  const styleWorld = world % 5;
  const showFlower = seed % 3 === 0;
  const showBerry = seed % 4 === 1;

  if (styleWorld === 4) {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect x="6" y="18" width="88" height="74" rx="18" fill="#3a4570" stroke="#1e2440" strokeWidth="4" />
        <rect x="6" y="8" width="88" height="68" rx="18" fill="#59689c" stroke="#1e2440" strokeWidth="4" />
        {/* Stone block seams */}
        <path
          d="M12 42 H88 M50 10 V42 M30 42 V74 M70 42 V74"
          stroke="#434f7d"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="14" y="14" width="28" height="6" rx="3" fill="#8998cc" opacity="0.6" />
        {showFlower && (
          <g transform="translate(50 40)">
            <path
              d="M-11 10 V0 A11 11 0 0 1 11 0 V10 Z"
              fill="#fde047"
              stroke="#1e2440"
              strokeWidth="3"
            />
            <path d="M0 -11 V10 M-11 1 H11" stroke="#b45309" strokeWidth="2.2" />
          </g>
        )}
        {showBerry && (
          <path
            d="M28 24 L30 29 L35 31 L30 33 L28 38 L26 33 L21 31 L26 29 Z"
            fill="#fef08a"
            opacity="0.9"
          />
        )}
      </svg>
    );
  }

  if (styleWorld === 3) {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect x="6" y="18" width="88" height="74" rx="20" fill="#c75267" stroke="#7d2538" strokeWidth="4" />
        <rect x="6" y="8" width="88" height="68" rx="20" fill="#f08296" stroke="#7d2538" strokeWidth="4" />
        <rect x="14" y="16" width="72" height="52" rx="13" fill="none" stroke="#ffc4cf" strokeWidth="4" opacity="0.72" />
        <circle cx="32" cy="29" r="6" fill="#ffd9e0" opacity="0.7" />
        {showFlower && (
          <path
            d="M36 52 Q50 36 64 52"
            fill="none"
            stroke="#fff7ed"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
      </svg>
    );
  }

  if (styleWorld === 1) {
    // Beach sandstone rock
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect x="6" y="18" width="88" height="74" rx="20" fill="#7c9eb2" stroke="#456578" strokeWidth="4" />
        <rect x="6" y="8" width="88" height="70" rx="20" fill="#9fc2d4" stroke="#456578" strokeWidth="4" />
        <ellipse cx="32" cy="26" rx="16" ry="7" fill="#c7e2ef" opacity="0.7" />
        <path
          d="M22 52 Q50 60 78 52"
          fill="none"
          stroke="#7fa5ba"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {showFlower && (
          <g transform="translate(64 32)">
            <circle cx="0" cy="0" r="10" fill="#fb7185" stroke="#9f1239" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="4" fill="#ffe4e6" />
          </g>
        )}
        {showBerry && (
          <g transform="translate(26 42)">
            <path d="M-8 4 L0 -8 L8 4 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2.2" />
          </g>
        )}
      </svg>
    );
  }

  if (styleWorld === 2) {
    // Forest mossy timber block
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect x="6" y="20" width="88" height="72" rx="18" fill="#5e3d26" stroke="#3b2313" strokeWidth="4" />
        <rect x="6" y="8" width="88" height="68" rx="18" fill="#825736" stroke="#3b2313" strokeWidth="4" />
        {/* Moss cap */}
        <path
          d="M12 34 Q24 14 50 14 Q76 14 88 34 Q78 44 65 37 Q52 46 38 38 Q22 44 12 34 Z"
          fill="#55a654"
          stroke="#275c28"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <ellipse cx="36" cy="24" rx="11" ry="4.5" fill="#88d47b" opacity="0.7" />
        {showFlower && (
          <g transform="translate(67 52)">
            <rect x="-3" y="0" width="6" height="9" rx="2" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
            <path d="M-11 2 Q0 -14 11 2 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.2" />
            <circle cx="-4" cy="-3" r="2" fill="#fff" />
            <circle cx="4" cy="-2" r="1.7" fill="#fff" />
          </g>
        )}
      </svg>
    );
  }

  // Garden lush leafy hedge (World 0)
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <rect x="5" y="18" width="90" height="74" rx="20" fill="#3a8c45" stroke="#1f5927" strokeWidth="4" />
      <rect x="5" y="8" width="90" height="68" rx="20" fill="#52b85a" stroke="#1f5927" strokeWidth="4" />
      {/* Leaf puffs */}
      <circle cx="29" cy="30" r="16" fill="#63cf66" />
      <circle cx="67" cy="28" r="15" fill="#63cf66" />
      <circle cx="49" cy="24" r="13" fill="#7be078" />
      <ellipse cx="30" cy="21" rx="8" ry="4" fill="#a7f2a0" opacity="0.7" />
      {showFlower && (
        <g transform="translate(67 45)">
          <circle cx="0" cy="-6" r="4.5" fill="#ffffff" />
          <circle cx="6" cy="0" r="4.5" fill="#ffffff" />
          <circle cx="0" cy="6" r="4.5" fill="#ffffff" />
          <circle cx="-6" cy="0" r="4.5" fill="#ffffff" />
          <circle cx="0" cy="0" r="4" fill="#facc15" />
        </g>
      )}
      {showBerry && (
        <g transform="translate(27 49)">
          <circle cx="0" cy="0" r="5" fill="#fb7185" stroke="#9f1239" strokeWidth="2" />
          <circle cx="10" cy="4" r="4.5" fill="#fb7185" stroke="#9f1239" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

/**
 * Crisp geometric card artwork for Memory Match.
 * Milo, Pip, and Luna cards wear the player's currently equipped Market outfit!
 */
export const MemoryIconSprite: React.FC<{
  icon: MemoryCardIcon;
  outfit: MiloOutfit;
  equippedByCharacter?: Record<CharacterId, MiloOutfit>;
}> = ({ icon, outfit, equippedByCharacter }) => {
  if (icon === 'milo' || icon === 'pip' || icon === 'luna') {
    const resolvedOutfit = equippedByCharacter ? equippedByCharacter[icon] : outfit;
    return (
      <PlayerSprite
        character={icon}
        facing="DOWN"
        pushing={false}
        celebrating={false}
        outfit={resolvedOutfit}
      />
    );
  }

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      {icon === 'star' && (
        <path
          d="M50 16 L59 38 L83 40 L65 56 L70 79 L50 67 L30 79 L35 56 L17 40 L41 38 Z"
          fill="#fbbf24"
          stroke="#92400e"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {icon === 'heart' && (
        <path
          d="M50 78 C20 58 18 35 31 24 C41 16 48 24 50 31 C52 24 59 16 69 24 C82 35 80 58 50 78 Z"
          fill="#fb7185"
          stroke="#9f1239"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {icon === 'sun' && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="45"
              y="14"
              width="10"
              height="14"
              rx="5"
              fill="#f59e0b"
              stroke="#92400e"
              strokeWidth="2.5"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="20" fill="#fde047" stroke="#92400e" strokeWidth="4" />
        </g>
      )}
      {icon === 'flower' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx="50"
              cy="28"
              r="14"
              fill="#c084fc"
              stroke="#581c87"
              strokeWidth="3.5"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="11" fill="#fde047" stroke="#854d0e" strokeWidth="3.5" />
        </g>
      )}
      {icon === 'acorn' && (
        <g>
          <path d="M50 18 Q54 11 60 14" fill="none" stroke="#451a03" strokeWidth="4" strokeLinecap="round" />
          <path d="M28 45 Q50 19 72 45 Z" fill="#92400e" stroke="#451a03" strokeWidth="4" strokeLinejoin="round" />
          <path d="M31 45 Q31 76 50 83 Q69 76 69 45 Z" fill="#d97706" stroke="#451a03" strokeWidth="4" strokeLinejoin="round" />
          <path d="M40 52 Q42 64 47 72" fill="none" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
      {icon === 'rainbow' && (
        <g>
          <path d="M16 68 A34 34 0 0 1 84 68" fill="none" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" />
          <path d="M25 68 A25 25 0 0 1 75 68" fill="none" stroke="#fbbf24" strokeWidth="9" strokeLinecap="round" />
          <path d="M34 68 A16 16 0 0 1 66 68" fill="none" stroke="#38bdf8" strokeWidth="9" strokeLinecap="round" />
          <circle cx="20" cy="70" r="11" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="80" cy="70" r="11" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
        </g>
      )}
      {icon === 'butterfly' && (
        <g>
          <ellipse cx="32" cy="40" rx="18" ry="15" transform="rotate(-18 32 40)" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="3.5" />
          <ellipse cx="68" cy="40" rx="18" ry="15" transform="rotate(18 68 40)" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="3.5" />
          <ellipse cx="35" cy="64" rx="13" ry="11" transform="rotate(16 35 64)" fill="#7dd3fc" stroke="#0c4a6e" strokeWidth="3.5" />
          <ellipse cx="65" cy="64" rx="13" ry="11" transform="rotate(-16 65 64)" fill="#7dd3fc" stroke="#0c4a6e" strokeWidth="3.5" />
          <rect x="45" y="28" width="10" height="44" rx="5" fill="#1e293b" />
          <circle cx="32" cy="39" r="5" fill="#fde047" />
          <circle cx="68" cy="39" r="5" fill="#fde047" />
        </g>
      )}
      {icon === 'cupcake' && (
        <g>
          <path d="M26 52 L34 80 H66 L74 52 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="4" strokeLinejoin="round" />
          <path d="M22 52 Q24 30 50 28 Q76 30 78 52 Q65 60 50 54 Q35 60 22 52 Z" fill="#f9a8d4" stroke="#831843" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="50" cy="24" r="8" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3.5" />
        </g>
      )}
      {icon === 'balloon' && (
        <g>
          <path d="M50 66 Q46 78 52 88" fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="50" cy="41" rx="23" ry="26" fill="#4ade80" stroke="#14532d" strokeWidth="4" />
          <ellipse cx="42" cy="32" rx="6" ry="10" transform="rotate(-20 42 32)" fill="#bbf7d0" opacity="0.8" />
          <path d="M45 65 L50 71 L55 65 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
        </g>
      )}
      {icon === 'crown' && (
        <g>
          <path d="M18 72 L24 30 L40 48 L50 22 L60 48 L76 30 L82 72 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="4" strokeLinejoin="round" />
          <rect x="20" y="64" width="60" height="12" rx="5" fill="#f59e0b" stroke="#92400e" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
          <circle cx="33" cy="53" r="4.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
          <circle cx="67" cy="53" r="4.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
        </g>
      )}
      {icon === 'mushroom' && (
        <g>
          <rect x="38" y="50" width="24" height="32" rx="8" fill="#fef3c7" stroke="#78350f" strokeWidth="4" />
          <path d="M14 54 Q18 16 50 16 Q82 16 86 54 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="34" cy="36" r="7" fill="#fff7ed" />
          <circle cx="62" cy="34" r="6" fill="#fff7ed" />
          <circle cx="49" cy="26" r="4.5" fill="#fff7ed" />
        </g>
      )}
      {icon === 'berry' && (
        <g>
          <path d="M50 28 Q42 15 28 18 Q36 28 50 28 Z" fill="#22c55e" stroke="#14532d" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M50 28 Q58 15 72 18 Q64 28 50 28 Z" fill="#4ade80" stroke="#14532d" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M22 44 Q22 28 50 28 Q78 28 78 44 Q78 72 50 84 Q22 72 22 44 Z" fill="#f43f5e" stroke="#881337" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="46" r="3" fill="#ffe4e6" />
          <circle cx="60" cy="48" r="3" fill="#ffe4e6" />
          <circle cx="48" cy="60" r="3" fill="#ffe4e6" />
          <circle cx="38" cy="65" r="2.5" fill="#ffe4e6" />
          <circle cx="61" cy="66" r="2.5" fill="#ffe4e6" />
        </g>
      )}
    </svg>
  );
};

const COLOR_POP_STYLES: Record<
  ColorPopTileColor,
  { top: string; side: string; stroke: string; symbol: string; rim: string }
> = {
  red: {
    top: '#ff6b57',
    side: '#c93a28',
    stroke: '#7d1f14',
    symbol: '#fff1d6',
    rim: '#ffa092',
  },
  blue: {
    top: '#38bdf8',
    side: '#0284c7',
    stroke: '#0c4a6e',
    symbol: '#f0f9ff',
    rim: '#93ddff',
  },
  yellow: {
    top: '#fbbf24',
    side: '#d97706',
    stroke: '#78350f',
    symbol: '#fffbeb',
    rim: '#fde68a',
  },
  purple: {
    top: '#a855f7',
    side: '#7e22ce',
    stroke: '#4c1d95',
    symbol: '#faf5ff',
    rim: '#d8b4fe',
  },
  green: {
    top: '#4ade80',
    side: '#16a34a',
    stroke: '#14532d',
    symbol: '#f0fdf4',
    rim: '#a7f3d0',
  },
};

/**
 * Glossy bubble-block tile for Color Pop with paired geometric shape
 * for color-blind accessibility (red=star, blue=heart, yellow=sun, purple=flower, green=leaf).
 */
export const ColorPopTileSprite: React.FC<{
  color: ColorPopTileColor;
  highlighted: boolean;
  hinted: boolean;
}> = ({ color, highlighted, hinted }) => {
  const s = COLOR_POP_STYLES[color];
  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-full w-full transition-transform duration-150 ${
        highlighted ? 'scale-95 brightness-110' : ''
      } ${hinted ? 'brightness-110' : ''}`}
      aria-hidden="true"
    >
      {hinted && (
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="26"
          fill="none"
          stroke="#fef08a"
          strokeWidth="9"
        />
      )}
      <rect
        x="8"
        y="16"
        width="84"
        height="76"
        rx="22"
        fill={s.side}
        stroke={hinted ? '#ffffff' : s.stroke}
        strokeWidth={hinted ? '6' : '4'}
      />
      <rect
        x="8"
        y="8"
        width="84"
        height="74"
        rx="22"
        fill={s.top}
        stroke={hinted ? '#ffffff' : s.stroke}
        strokeWidth={hinted ? '6' : '4'}
      />
      <rect
        x="18"
        y="15"
        width="34"
        height="9"
        rx="4.5"
        fill={s.rim}
        opacity="0.72"
      />

      {color === 'red' && (
        <path
          d="M50 25 L57 40 L73 42 L61 53 L64 68 L50 60 L36 68 L39 53 L27 42 L43 40 Z"
          fill={s.symbol}
          stroke={s.stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {color === 'blue' && (
        <path
          d="M50 67 C29 53 27 38 36 30 C42 25 48 30 50 35 C52 30 58 25 64 30 C73 38 71 53 50 67 Z"
          fill={s.symbol}
          stroke={s.stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {color === 'yellow' && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="46.5"
              y="22"
              width="7"
              height="9"
              rx="3.5"
              fill={s.symbol}
              stroke={s.stroke}
              strokeWidth="2"
              transform={`rotate(${deg} 50 46)`}
            />
          ))}
          <circle cx="50" cy="46" r="13" fill={s.symbol} stroke={s.stroke} strokeWidth="3" />
        </g>
      )}
      {color === 'purple' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx="50"
              cy="32"
              r="8.5"
              fill={s.symbol}
              stroke={s.stroke}
              strokeWidth="2.5"
              transform={`rotate(${deg} 50 46)`}
            />
          ))}
          <circle cx="50" cy="46" r="6.5" fill="#fde047" stroke={s.stroke} strokeWidth="2.5" />
        </g>
      )}
      {color === 'green' && (
        <path
          d="M30 64 Q30 30 70 26 Q70 60 36 66 M30 64 L54 41"
          fill={s.symbol}
          stroke={s.stroke}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

/**
 * Indestructible carved garden stone block for Color Pop fixed obstacles.
 * Clearly distinct in silhouette, texture, and lock emblem from poppable tiles.
 */
export const ColorPopStoneSprite: React.FC = () => (
  <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
    <rect x="6" y="16" width="88" height="78" rx="20" fill="#475569" stroke="#1e293b" strokeWidth="4.5" />
    <rect x="6" y="7" width="88" height="74" rx="20" fill="#64748b" stroke="#1e293b" strokeWidth="4.5" />
    <rect x="13" y="13" width="74" height="60" rx="14" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
    {/* Stone cracks & beveled rivets */}
    <path d="M18 32 L32 39 L28 52 M82 54 L67 48 L72 34" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
    <circle cx="22" cy="22" r="3.2" fill="#e2e8f0" stroke="#334155" strokeWidth="1.6" />
    <circle cx="78" cy="22" r="3.2" fill="#e2e8f0" stroke="#334155" strokeWidth="1.6" />
    <circle cx="22" cy="64" r="3.2" fill="#e2e8f0" stroke="#334155" strokeWidth="1.6" />
    <circle cx="78" cy="64" r="3.2" fill="#e2e8f0" stroke="#334155" strokeWidth="1.6" />
    {/* Small moss tuft + center X brace */}
    <path d="M35 28 L65 58 M65 28 L35 58" stroke="#334155" strokeWidth="5.5" strokeLinecap="round" opacity="0.55" />
    <rect x="33" y="39" width="34" height="22" rx="6" fill="#475569" stroke="#1e293b" strokeWidth="2.8" />
    <path d="M43 39 V32 A7 7 0 0 1 57 32 V39" fill="none" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
    <circle cx="50" cy="49" r="3.6" fill="#e2e8f0" />
  </svg>
);
