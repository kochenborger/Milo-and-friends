import React from 'react';
import { ColorPopTileColor } from '../../games/color-pop/types';
import { BlockVariant, Direction, WorldId } from '../../games/magic-blocks/types';
import { MemoryCardIcon } from '../../games/memory-match/types';
import { DEFAULT_OUTFIT } from '../shop';
import { CharacterId, MiloOutfit, ShopItem } from '../types';

const CHARACTER_PALETTES: Record<
  CharacterId,
  {
    body: string;
    head: string;
    stroke: string;
    innerEar: string;
    boot: string;
    bootStroke: string;
    cheek: string;
    nose: string;
    eye: string;
  }
> = {
  milo: {
    body: '#fff4de',
    head: '#fff6e6',
    stroke: '#5d3e24',
    innerEar: '#f7a8a0',
    boot: '#8c542a',
    bootStroke: '#4f2e15',
    cheek: '#f7a097',
    nose: '#d95c5c',
    eye: '#3b2618',
  },
  pip: {
    body: '#f97316',
    head: '#fb923c',
    stroke: '#7c2d12',
    innerEar: '#ffedd5',
    boot: '#5c2808',
    bootStroke: '#361402',
    cheek: '#fdba74',
    nose: '#2c1406',
    eye: '#2c1406',
  },
  luna: {
    body: '#c4b5fd',
    head: '#d8cbff',
    stroke: '#4c1d95',
    innerEar: '#f9a8d4',
    boot: '#7c3aed',
    bootStroke: '#3b0764',
    cheek: '#f5b0d5',
    nose: '#e1638f',
    eye: '#2e1065',
  },
};

/**
 * Milo (bunny), Pip (fox), and Luna (kitten) sharing the exact same live
 * customizable hats, scarves, outfits, and accessories purchased in the Market.
 */
export const PlayerSprite: React.FC<{
  character?: CharacterId;
  facing: Direction;
  pushing: boolean;
  celebrating: boolean;
  outfit?: MiloOutfit;
}> = ({
  character = 'milo',
  facing,
  pushing,
  celebrating,
  outfit = DEFAULT_OUTFIT,
}) => {
  const species = CHARACTER_PALETTES[character];
  const flipX = facing === 'LEFT' ? -1 : 1;
  const lookingDown = facing === 'DOWN';
  const lookingUp = facing === 'UP';

  const renderOutfitBody = () => {
    if (outfit.outfit === 'overalls') {
      return (
        <g>
          <path
            d="M31 67 H69 V79 Q69 87 50 87 Q31 87 31 79 Z"
            fill="#3b82f6"
            stroke="#1e3a8a"
            strokeWidth="2.8"
          />
          <rect x="35" y="59" width="7" height="14" rx="3" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.4" />
          <rect x="58" y="59" width="7" height="14" rx="3" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.4" />
          <circle cx="38.5" cy="70" r="2.2" fill="#fde047" />
          <circle cx="61.5" cy="70" r="2.2" fill="#fde047" />
          <rect x="44" y="74" width="12" height="8" rx="3" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="2" />
        </g>
      );
    }
    if (outfit.outfit === 'sweater') {
      return (
        <g>
          <ellipse
            cx="50"
            cy="72"
            rx="21.5"
            ry="15.5"
            fill="#a855f7"
            stroke="#581c87"
            strokeWidth="3"
          />
          <path
            d="M50 67 L52 71.5 L57 72 L53.2 75.5 L54.2 80 L50 77.6 L45.8 80 L46.8 75.5 L43 72 L48 71.5 Z"
            fill="#fde047"
            stroke="#78350f"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>
      );
    }
    if (outfit.outfit === 'knight') {
      return (
        <g>
          <path
            d="M30 63 Q50 58 70 63 L67 82 Q50 88 33 82 Z"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M50 63 V84 M33 73 H67" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="50" cy="73" r="4" fill="#fde047" stroke="#92400e" strokeWidth="2" />
        </g>
      );
    }
    return null;
  };

  const renderScarf = () => {
    if (outfit.scarf === 'ocean') {
      return (
        <g>
          <path d="M32 61 Q50 70 68 61 Q69 68 50 73 Q31 68 32 61 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="3" strokeLinejoin="round" />
          <path d="M44 69 L40 81 L50 76 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    }
    if (outfit.scarf === 'rainbow') {
      return (
        <g>
          <path d="M32 61 Q50 70 68 61 Q69 68 50 73 Q31 68 32 61 Z" fill="#f43f5e" stroke="#4c1d95" strokeWidth="3" strokeLinejoin="round" />
          <path d="M34 64 Q50 71 66 64" fill="none" stroke="#fde047" strokeWidth="3" />
          <path d="M36 67 Q50 72 64 67" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
          <path d="M44 69 L40 81 L50 76 Z" fill="#a855f7" stroke="#4c1d95" strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      );
    }
    if (outfit.scarf === 'royal') {
      return (
        <g>
          <path d="M27 64 Q18 78 24 89 L42 84 L50 85 L58 84 L76 89 Q82 78 73 64 Z" fill="#be123c" stroke="#4c0519" strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 61 Q50 70 68 61 Q69 68 50 72 Q31 68 32 61 Z" fill="#e11d48" stroke="#4c0519" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="50" cy="67" r="4.8" fill="#fde047" stroke="#92400e" strokeWidth="2.2" />
        </g>
      );
    }
    // Default orange scarf
    return (
      <g>
        <path
          d="M32 61 Q50 70 68 61 Q69 68 50 73 Q31 68 32 61 Z"
          fill="#f97316"
          stroke="#7c2d12"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M44 69 L40 80 L50 76 Z"
          fill="#fb923c"
          stroke="#7c2d12"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </g>
    );
  };

  const renderHat = () => {
    if (outfit.hat === 'sunhat') {
      return (
        <g>
          <ellipse cx="50" cy="36" rx="34" ry="8" fill="#facc15" stroke="#854d0e" strokeWidth="3.2" />
          <path d="M31 35 Q50 15 69 35 Z" fill="#fde047" stroke="#854d0e" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M33 32 Q50 37 67 32" fill="none" stroke="#ef4444" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      );
    }
    if (outfit.hat === 'bandana') {
      return (
        <g>
          <path d="M24 41 Q50 22 76 41 Q67 34 50 36 Q33 34 24 41 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M30 35 Q50 27 70 35" fill="none" stroke="#fef2f2" strokeWidth="2.5" strokeDasharray="5 5" />
          <path d="M74 37 L84 33 L80 42 Z" fill="#f87171" stroke="#7f1d1d" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    }
    if (outfit.hat === 'wizard') {
      return (
        <g>
          <ellipse cx="50" cy="37" rx="31" ry="7.5" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="3.2" />
          <path d="M32 36 L47 6 L68 36 Z" fill="#6366f1" stroke="#1e1b4b" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M47 18 L49 22 L53 22.5 L50 25 L50.8 29 L47 27 L43.2 29 L44 25 L41 22.5 L45 22 Z" fill="#fde047" />
        </g>
      );
    }
    if (outfit.hat === 'crown') {
      return (
        <g>
          <path
            d="M30 36 L34 16 L44 26 L50 11 L56 26 L66 16 L70 36 Z"
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="27" r="3.4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx="38" cy="29" r="2.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.2" />
          <circle cx="62" cy="29" r="2.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.2" />
        </g>
      );
    }
    // Default Leaf Explorer Cap
    return (
      <g>
        <path
          d="M23 41 Q50 18 77 41 Q67 35 50 37 Q33 35 23 41 Z"
          fill="#58b947"
          stroke="#2c6b24"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 37 Q50 28 68 37"
          fill="none"
          stroke="#8ce06c"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M50 26 Q48 18 43 17 Q47 22 50 26 Z"
          fill="#76d659"
          stroke="#2c6b24"
          strokeWidth="2.2"
        />
        <path
          d="M50 26 Q52 18 57 17 Q53 22 50 26 Z"
          fill="#76d659"
          stroke="#2c6b24"
          strokeWidth="2.2"
        />
      </g>
    );
  };

  const renderAccessoryOnFace = () => {
    if (outfit.accessory === 'shades' && !lookingUp) {
      return (
        <g>
          <rect x="31" y="42" width="16" height="10" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
          <rect x="53" y="42" width="16" height="10" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
          <path d="M47 45.5 H53" stroke="#0f172a" strokeWidth="2.8" />
          <path d="M35 45 L39 45" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <path d="M57 45 L61 45" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    if (outfit.accessory === 'flower') {
      return (
        <g transform="translate(30 33)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx="0"
              cy="-5.2"
              r="3.8"
              fill="#ffffff"
              stroke="#64748b"
              strokeWidth="1.2"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="3.5" fill="#fbbf24" />
        </g>
      );
    }
    return null;
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-full w-full drop-shadow-[0_4px_4px_rgba(62,40,18,0.28)] ${
        celebrating ? 'animate-happy-bounce' : ''
      }`}
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="50" cy="89" rx="26" ry="7" fill="rgba(48, 35, 16, 0.22)" />

      <g
        transform={`translate(50 52) scale(${flipX} ${pushing ? 0.94 : 1}) translate(-50 -52)`}
      >
        {/* Star Backpack behind body */}
        {outfit.accessory === 'backpack' && (
          <g>
            <rect
              x="14"
              y="55"
              width="20"
              height="24"
              rx="8"
              fill="#f59e0b"
              stroke="#78350f"
              strokeWidth="3"
            />
            <circle cx="24" cy="67" r="4.5" fill="#fef08a" stroke="#92400e" strokeWidth="1.6" />
          </g>
        )}

        {/* Species Ears */}
        {character === 'milo' && (
          <g>
            <ellipse
              cx="37"
              cy="21"
              rx="8.5"
              ry="16"
              transform="rotate(-12 37 21)"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="3.5"
            />
            <ellipse
              cx="37"
              cy="22"
              rx="4.3"
              ry="10"
              transform="rotate(-12 37 22)"
              fill={species.innerEar}
            />
            <ellipse
              cx="63"
              cy="21"
              rx="8.5"
              ry="16"
              transform="rotate(12 63 21)"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="3.5"
            />
            <ellipse
              cx="63"
              cy="22"
              rx="4.3"
              ry="10"
              transform="rotate(12 63 22)"
              fill={species.innerEar}
            />
          </g>
        )}

        {character === 'pip' && (
          <g>
            {/* Pointy Fox Ears with dark tips */}
            <path
              d="M27 40 L25 13 L45 29 Z"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M25 13 L26 24 L35 21 Z" fill="#431407" />
            <path d="M30 34 L29 22 L40 30 Z" fill={species.innerEar} />

            <path
              d="M73 40 L75 13 L55 29 Z"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M75 13 L74 24 L65 21 Z" fill="#431407" />
            <path d="M70 34 L71 22 L60 30 Z" fill={species.innerEar} />
          </g>
        )}

        {character === 'luna' && (
          <g>
            {/* Cute Triangular Kitten Ears */}
            <path
              d="M28 42 L30 16 L47 31 Z"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M32 36 L33 23 L42 31 Z" fill={species.innerEar} />
            <path
              d="M72 42 L70 16 L53 31 Z"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M68 36 L67 23 L58 31 Z" fill={species.innerEar} />
          </g>
        )}

        {/* Species Tails */}
        {character === 'milo' && (facing === 'LEFT' || facing === 'RIGHT' || lookingUp) && (
          <circle
            cx={lookingUp ? 50 : 28}
            cy={lookingUp ? 76 : 74}
            r="7.5"
            fill="#ffffff"
            stroke={species.stroke}
            strokeWidth="3"
          />
        )}

        {character === 'pip' && (
          <g>
            <path
              d="M32 75 Q14 78 14 60 Q14 48 26 52 Q24 62 34 68 Z"
              fill="#f97316"
              stroke={species.stroke}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M14 60 Q14 48 26 52 Q21 57 20 63 Q16 62 14 60 Z"
              fill="#fff7ed"
              stroke={species.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {character === 'luna' && (
          <g>
            <path
              d="M32 78 Q17 77 18 62 Q19 52 25 53"
              fill="none"
              stroke={species.stroke}
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d="M32 78 Q17 77 18 62 Q19 52 25 53"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="24" cy="53" r="3" fill="#f5f3ff" />
          </g>
        )}

        {/* Body */}
        <ellipse
          cx="50"
          cy="71"
          rx="22"
          ry="17"
          fill={species.body}
          stroke={species.stroke}
          strokeWidth="3.5"
        />

        {/* Soft cream belly patch for Pip & Luna */}
        {outfit.outfit === 'none' && character === 'pip' && (
          <ellipse cx="50" cy="74" rx="12" ry="10.5" fill="#fff1df" />
        )}
        {outfit.outfit === 'none' && character === 'luna' && (
          <ellipse cx="50" cy="74" rx="11.5" ry="9.5" fill="#f5f3ff" />
        )}

        {/* Equipped Outfit on body */}
        {renderOutfitBody()}

        {/* Cute boots / paws */}
        <ellipse
          cx="40"
          cy="86"
          rx="8"
          ry="5.5"
          fill={species.boot}
          stroke={species.bootStroke}
          strokeWidth="3"
        />
        <ellipse
          cx="60"
          cy="86"
          rx="8"
          ry="5.5"
          fill={species.boot}
          stroke={species.bootStroke}
          strokeWidth="3"
        />

        {/* Scarf / Royal Cape */}
        {renderScarf()}

        {/* Arms pushing */}
        {pushing ? (
          <ellipse
            cx="71"
            cy="68"
            rx="8"
            ry="5.5"
            fill={species.body}
            stroke={species.stroke}
            strokeWidth="3"
          />
        ) : (
          <>
            <ellipse
              cx="30"
              cy="69"
              rx="6"
              ry="4.5"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="2.8"
            />
            <ellipse
              cx="70"
              cy="69"
              rx="6"
              ry="4.5"
              fill={species.body}
              stroke={species.stroke}
              strokeWidth="2.8"
            />
          </>
        )}

        {/* Head */}
        <ellipse
          cx="50"
          cy="47"
          rx="25"
          ry="21"
          fill={species.head}
          stroke={species.stroke}
          strokeWidth="3.5"
        />

        {/* Cream fox cheeks mask for Pip */}
        {character === 'pip' && !lookingUp && (
          <path
            d="M27 51 Q39 46 50 56 Q61 46 73 51 Q69 65 50 67 Q31 65 27 51 Z"
            fill="#fff1df"
          />
        )}

        {/* Hat */}
        {renderHat()}

        {/* Face (hidden when facing strictly up) */}
        {!lookingUp && (
          <g transform={`translate(${facing === 'RIGHT' || facing === 'LEFT' ? 4 : 0} ${lookingDown ? 2 : 0})`}>
            {/* Rosy cheeks */}
            <ellipse cx="36" cy="53" rx="5" ry="3.2" fill={species.cheek} opacity="0.82" />
            <ellipse cx="64" cy="53" rx="5" ry="3.2" fill={species.cheek} opacity="0.82" />

            {/* Delicate whiskers for Luna */}
            {character === 'luna' && (
              <g stroke={species.stroke} strokeWidth="1.9" strokeLinecap="round" opacity="0.72">
                <path d="M23 50 L31 51.5 M24 55 L32 54.5" />
                <path d="M77 50 L69 51.5 M76 55 L68 54.5" />
              </g>
            )}

            {/* Happy Eyes */}
            {celebrating ? (
              <>
                <path
                  d="M38 47 Q42 41 46 47"
                  fill="none"
                  stroke={species.eye}
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <path
                  d="M54 47 Q58 41 62 47"
                  fill="none"
                  stroke={species.eye}
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <circle cx="42" cy="46" r="4.1" fill={species.eye} />
                <circle cx="40.6" cy="44.4" r="1.4" fill="#ffffff" />
                <circle cx="58" cy="46" r="4.1" fill={species.eye} />
                <circle cx="56.6" cy="44.4" r="1.4" fill="#ffffff" />
              </>
            )}

            {/* Nose & Smile */}
            <path d="M47.5 50.5 Q50 53 52.5 50.5 Z" fill={species.nose} />
            <path
              d={
                celebrating
                  ? 'M44 54 Q50 61 56 54 Z'
                  : 'M45.5 54 Q50 58 54.5 54'
              }
              fill={celebrating ? '#f27878' : 'none'}
              stroke={species.eye}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Accessory overlay (sunglasses / daisy pin) */}
        {renderAccessoryOnFace()}
      </g>
    </svg>
  );
};

/**
 * Clean isolated preview of a single shop item on the selected friend inside the Market grid.
 */
export const ShopItemPreview: React.FC<{
  item: ShopItem;
  baseOutfit: MiloOutfit;
  character?: CharacterId;
}> = ({ item, baseOutfit, character = 'milo' }) => {
  const previewOutfit: MiloOutfit = {
    ...baseOutfit,
    [item.category]: item.itemKey,
  };
  return (
    <div className="h-20 w-20 sm:h-24 sm:w-24">
      <PlayerSprite
        character={character}
        facing="DOWN"
        pushing={false}
        celebrating={false}
        outfit={previewOutfit}
      />
    </div>
  );
};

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
}> = ({ icon, outfit }) => {
  if (icon === 'milo' || icon === 'pip' || icon === 'luna') {
    return (
      <PlayerSprite
        character={icon}
        facing="DOWN"
        pushing={false}
        celebrating={false}
        outfit={outfit}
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
