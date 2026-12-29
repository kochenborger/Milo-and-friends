import React, { useId } from 'react';
import { Direction } from '../../games/magic-blocks/types';
import { DEFAULT_OUTFIT } from '../shop';
import { CharacterId, MiloOutfit } from '../types';

interface SpeciesTheme {
  furMain: string;
  furLight: string;
  furShade: string;
  belly: string;
  innerEarTop: string;
  innerEarBot: string;
  stroke: string;
  cheek: string;
  nose: string;
  eyeTop: string;
  eyeMid: string;
  eyeBot: string;
  eyeRim: string;
  bootTop: string;
  bootBot: string;
  bootSole: string;
  bootStroke: string;
}

const SPECIES_THEMES: Record<CharacterId, SpeciesTheme> = {
  milo: {
    furMain: '#fff0d2',
    furLight: '#fffdf7',
    furShade: '#e8c897',
    belly: '#fffdf7',
    innerEarTop: '#fbc8be',
    innerEarBot: '#ef928e',
    stroke: '#59361d',
    cheek: '#f78f89',
    nose: '#d65e68',
    eyeTop: '#4e2f19',
    eyeMid: '#361e0e',
    eyeBot: '#1c0d05',
    eyeRim: '#b87643',
    bootTop: '#a46435',
    bootBot: '#6e3d19',
    bootSole: '#49270e',
    bootStroke: '#3b1e0a',
  },
  pip: {
    furMain: '#fb8529',
    furLight: '#ffbe6b',
    furShade: '#cf4f12',
    belly: '#fff5e4',
    innerEarTop: '#fff4e3',
    innerEarBot: '#f5be8a',
    stroke: '#63250b',
    cheek: '#f48668',
    nose: '#3a1a0d',
    eyeTop: '#46240f',
    eyeMid: '#2d1507',
    eyeBot: '#170902',
    eyeRim: '#c97b3e',
    bootTop: '#733716',
    bootBot: '#461e09',
    bootSole: '#2e1204',
    bootStroke: '#290f04',
  },
  luna: {
    furMain: '#cdbaff',
    furLight: '#f0ebff',
    furShade: '#987ae6',
    belly: '#faf7ff',
    innerEarTop: '#fcd5ea',
    innerEarBot: '#f18dbc',
    stroke: '#462273',
    cheek: '#f59bc9',
    nose: '#dc5b8f',
    eyeTop: '#51288c',
    eyeMid: '#32155c',
    eyeBot: '#190833',
    eyeRim: '#a974eb',
    bootTop: '#8854e3',
    bootBot: '#5c2eb3',
    bootSole: '#3c1b7d',
    bootStroke: '#2b125c',
  },
  koko: {
    furMain: '#b3bac6',
    furLight: '#e3e8f0',
    furShade: '#818998',
    belly: '#f4f6fa',
    innerEarTop: '#fdf2ed',
    innerEarBot: '#e8c4be',
    stroke: '#334155',
    cheek: '#f29ea3',
    nose: '#2a303b',
    eyeTop: '#3b4252',
    eyeMid: '#232833',
    eyeBot: '#0f1218',
    eyeRim: '#7f8ea3',
    bootTop: '#64748b',
    bootBot: '#334155',
    bootSole: '#1e293b',
    bootStroke: '#0f172a',
  },
};

/**
 * Illustrated watercolor-and-ink storybook friend sprite (Milo bunny, Pip fox, Luna kitten, Koko koala).
 * Supports both full-body costumes (witch, vampire, warrior, astronaut, fairy, explorer, etc.)
 * mix-and-match hats, scarves, outfits, accessories, and directional running animation.
 */
export const StorybookFriend: React.FC<{
  character?: CharacterId;
  facing: Direction;
  pushing?: boolean;
  celebrating?: boolean;
  running?: boolean;
  runPhase?: number;
  outfit?: MiloOutfit;
  className?: string;
}> = ({
  character = 'milo',
  facing,
  pushing = false,
  celebrating = false,
  running = false,
  runPhase = 0,
  outfit = DEFAULT_OUTFIT,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const s = SPECIES_THEMES[character];
  const flipX = facing === 'LEFT' ? -1 : 1;
  const lookingDown = facing === 'DOWN';
  const lookingUp = facing === 'UP';
  const costume = outfit.costume ?? 'none';
  const hasCostume = costume !== 'none';

  // Smooth sinusoidal running stride when running prop is active
  const stride = running ? Math.sin(runPhase * Math.PI * 2) : 0;
  const bobY = running ? -Math.abs(stride) * 3.6 : 0;
  const leanDeg = running ? (facing === 'RIGHT' || facing === 'LEFT' ? 7 : 0) : 0;
  const leftFootX = 40 + stride * (facing === 'UP' || facing === 'DOWN' ? 1 : 6.5);
  const leftFootY = 86 + (running ? Math.max(-4.5, -stride * 4.5) : 0);
  const rightFootX = 60 - stride * (facing === 'UP' || facing === 'DOWN' ? 1 : 6.5);
  const rightFootY = 86 + (running ? Math.max(-4.5, stride * 4.5) : 0);
  const leftArmRot = -14 + stride * 24;
  const rightArmRot = 14 - stride * 24;
  const shadowScale = running ? 1 - Math.abs(stride) * 0.14 : 1;

  const gHead = `h-${uid}`;
  const gBody = `b-${uid}`;
  const gEar = `e-${uid}`;
  const gEye = `y-${uid}`;
  const gBoot = `bt-${uid}`;
  const gCheek = `c-${uid}`;
  const gGold = `g-${uid}`;
  const gLeaf = `l-${uid}`;
  const gRoyal = `r-${uid}`;
  const gGlass = `gl-${uid}`;
  const gWing = `w-${uid}`;

  const showFangs =
    !lookingUp &&
    (costume === 'vampire' ||
      outfit.scarf === 'vampire_cape' ||
      outfit.scarf === 'vampire_cloak');

  /* ==================== BACK LAYER (CAPES, WINGS, PACKS, OXYGEN TANKS) ==================== */
  const renderBackGear = () => {
    if (hasCostume) {
      if (costume === 'astronaut') {
        return (
          <g>
            {/* Compact life-support backpack */}
            <rect x="14" y="54" width="16" height="26" rx="6" fill="#e2e8f0" stroke="#334155" strokeWidth="2.4" />
            <rect x="16" y="58" width="12" height="6" rx="2" fill={character === 'pip' ? '#fb923c' : character === 'luna' ? '#c084fc' : '#38bdf8'} />
            <circle cx="19" cy="70" r="1.8" fill="#ef4444" />
            <circle cx="24" cy="70" r="1.8" fill="#22c55e" />
          </g>
        );
      }
      if (costume === 'vampire') {
        return (
          <g>
            {/* High dramatic bat-wing vampire collar + flowing cape */}
            <path
              d="M22 44 Q14 58 10 88 Q26 82 36 86 Q50 81 64 86 Q74 82 90 88 Q86 58 78 44 Q64 37 50 45 Q36 37 22 44 Z"
              fill={character === 'luna' ? '#3b0764' : character === 'pip' ? '#1e1b4b' : '#450a0a'}
              stroke="#1f1118"
              strokeWidth="2.7"
              strokeLinejoin="round"
            />
            <path
              d="M25 46 Q20 62 17 81 Q33 76 50 79 Q67 76 83 81 Q80 62 75 46 Q62 40 50 47 Q38 40 25 46 Z"
              fill={character === 'luna' ? '#7e22ce' : character === 'pip' ? '#4338ca' : '#b91c1c'}
            />
          </g>
        );
      }
      if (costume === 'warrior' || costume === 'paladin' || costume === 'valkyrie') {
        const capeMain =
          costume === 'paladin' ? '#fef3c7' : costume === 'valkyrie' ? '#38bdf8' : '#dc2626';
        const capeStroke =
          costume === 'paladin' ? '#b45309' : costume === 'valkyrie' ? '#0c4a6e' : '#7f1d1d';
        return (
          <path
            d="M25 60 Q14 78 20 91 Q36 85 50 87 Q64 85 80 91 Q86 78 75 60 Z"
            fill={capeMain}
            stroke={capeStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        );
      }
      if (costume === 'robin' || costume === 'explorer') {
        return (
          <path
            d="M24 60 Q13 78 20 90 Q35 85 50 87 Q65 85 80 90 Q87 78 76 60 Z"
            fill={costume === 'explorer' ? '#92400e' : '#166534'}
            stroke={costume === 'explorer' ? '#451a03' : '#052e16'}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        );
      }
      if (costume === 'wizard_costume') {
        return (
          <path
            d="M24 60 Q12 79 20 91 Q36 85 50 87 Q64 85 80 91 Q88 79 76 60 Z"
            fill="#312e81"
            stroke="#1e1b4b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        );
      }
      if (costume === 'fairy') {
        return (
          <g opacity="0.95">
            {/* Upper translucent shimmer wings */}
            <path
              d="M36 62 Q4 36 11 58 Q15 72 34 68 Z"
              fill={`url(#${gWing})`}
              stroke="#0ea5e9"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M64 62 Q96 36 89 58 Q85 72 66 68 Z"
              fill={`url(#${gWing})`}
              stroke="#0ea5e9"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Lower petal wings */}
            <path
              d="M34 68 Q12 72 19 84 Q28 89 36 74 Z"
              fill={`url(#${gWing})`}
              stroke="#c084fc"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M66 68 Q88 72 81 84 Q72 89 64 74 Z"
              fill={`url(#${gWing})`}
              stroke="#c084fc"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Delicate shimmer veins */}
            <path d="M27 56 Q19 52 16 55 M73 56 Q81 52 84 55" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      }
      return null;
    }

    // Mix-and-match back accessories / capes / wings
    if (outfit.scarf === 'fairy_wings') {
      return (
        <g opacity="0.95">
          <path d="M36 62 Q4 36 11 58 Q15 72 34 68 Z" fill={`url(#${gWing})`} stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" />
          <path d="M64 62 Q96 36 89 58 Q85 72 66 68 Z" fill={`url(#${gWing})`} stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 68 Q12 72 19 84 Q28 89 36 74 Z" fill={`url(#${gWing})`} stroke="#c084fc" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M66 68 Q88 72 81 84 Q72 89 64 74 Z" fill={`url(#${gWing})`} stroke="#c084fc" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      );
    }
    if (outfit.scarf === 'bat_cape') {
      return (
        <path
          d="M23 58 Q12 70 15 88 Q27 81 36 86 Q50 80 64 86 Q73 81 85 88 Q88 70 77 58 Z"
          fill="#2e1065"
          stroke="#1e1b4b"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      );
    }
    if (outfit.scarf === 'vampire_cape' || outfit.scarf === 'vampire_cloak') {
      const inner = outfit.scarf === 'vampire_cloak' ? '#6d28d9' : '#b91c1c';
      return (
        <g>
          <path d="M22 46 Q14 64 14 88 Q32 82 50 85 Q68 82 86 88 Q86 64 78 46 Q62 40 50 47 Q38 40 22 46 Z" fill="#1e1b4b" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M26 48 Q20 65 20 82 Q35 77 50 80 Q65 77 80 82 Q80 65 74 48 Q62 42 50 49 Q38 42 26 48 Z" fill={inner} />
        </g>
      );
    }
    if (outfit.scarf === 'knight_cape') {
      return (
        <path d="M24 60 Q14 78 21 90 Q36 85 50 87 Q64 85 79 90 Q86 78 76 60 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.6" strokeLinejoin="round" />
      );
    }
    if (outfit.scarf === 'hero_cape') {
      return (
        <path d="M23 60 Q12 79 19 91 Q35 84 50 87 Q65 84 81 91 Q88 79 77 60 Z" fill="#dc2626" stroke={`url(#${gGold})`} strokeWidth="2.8" strokeLinejoin="round" />
      );
    }
    if (outfit.scarf === 'wizard_cloak' || outfit.scarf === 'star_cape') {
      return (
        <g>
          <path d="M23 60 Q12 79 20 91 Q36 85 50 87 Q64 85 80 91 Q88 79 77 60 Z" fill="#312e81" stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="24" cy="79" r="1.5" fill="#fde047" />
          <circle cx="77" cy="77" r="1.8" fill="#fde047" />
        </g>
      );
    }
    if (outfit.scarf === 'outback_cape') {
      return (
        <path d="M23 60 Q13 79 20 90 Q36 85 50 87 Q64 85 80 90 Q87 79 77 60 Z" fill="#15803d" stroke="#14532d" strokeWidth="2.6" strokeLinejoin="round" />
      );
    }
    if (outfit.accessory === 'backpack') {
      return (
        <g>
          <path d="M34 61 Q27 68 30 77" fill="none" stroke="#6b3d1e" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="10" y="46" width="21" height="10" rx="5" fill="#c48a47" stroke="#593214" strokeWidth="2.3" />
          <ellipse cx="14" cy="51" rx="3.1" ry="4.1" fill="#e5b877" stroke="#593214" strokeWidth="1.7" />
          <path d="M22 46 V56" stroke="#593214" strokeWidth="2.1" />
          <rect x="11" y="54" width="21" height="25" rx="8" fill="#b5743c" stroke="#593214" strokeWidth="2.5" />
          <path d="M12 62 Q21.5 67 31 62 V58 Q31 54 21.5 54 Q12 54 12 58 Z" fill="#d19356" stroke="#593214" strokeWidth="2" />
          <rect x="19" y="62.5" width="5" height="5" rx="1.2" fill={`url(#${gGold})`} stroke="#713f12" strokeWidth="1.3" />
          <path d="M21.5 70 L22.8 72.7 L25.6 73 L23.5 75 L24 77.8 L21.5 76.3 L19 77.8 L19.5 75 L17.4 73 L20.2 72.7 Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      );
    }
    if (outfit.accessory === 'lantern_satchel') {
      return (
        <g>
          <rect x="11" y="58" width="18" height="21" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="2.3" />
          <circle cx="20" cy="68" r="5" fill="#fef08a" stroke="#b45309" strokeWidth="1.6" />
          <circle cx="20" cy="68" r="2.6" fill="#fffbeb" />
        </g>
      );
    }
    return null;
  };

  /* ==================== TAIL ==================== */
  const renderTail = () => {
    if (character === 'milo') {
      return (
        <g>
          <circle
            cx={lookingUp ? 50 : 30}
            cy={lookingUp ? 78 : 77}
            r={lookingUp ? 7.5 : 6}
            fill="#fffdf8"
            stroke={s.stroke}
            strokeWidth="2.4"
          />
          <circle cx={lookingUp ? 47.5 : 28.5} cy={lookingUp ? 75.5 : 75} r="2" fill="#ffffff" />
        </g>
      );
    }
    if (character === 'pip') {
      return (
        <g>
          <path
            d="M32 77 Q11 83 8 62 Q7 46 21 43 Q18 52 24 58 Q29 63 36 69 Z"
            fill={`url(#${gBody})`}
            stroke={s.stroke}
            strokeWidth="2.7"
            strokeLinejoin="round"
          />
          <path
            d="M21 43 Q11 46 9 57 Q14 54 17 58 Q19 52 24 55 Q20 48 21 43 Z"
            fill="#fff8ec"
            stroke={s.stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>
      );
    }
    if (character === 'koko') {
      return (
        <circle
          cx={lookingUp ? 50 : 31}
          cy={lookingUp ? 78 : 77}
          r="5"
          fill="#d7dde6"
          stroke={s.stroke}
          strokeWidth="2.2"
        />
      );
    }
    return (
      <g>
        <path d="M32 79 Q14 78 14 60 Q14 48 22 47" fill="none" stroke={s.stroke} strokeWidth="10.5" strokeLinecap="round" />
        <path d="M32 79 Q14 78 14 60 Q14 48 22 47" fill="none" stroke={`url(#${gBody})`} strokeWidth="6.2" strokeLinecap="round" />
        <path d="M16 53 Q17 47 22 47" fill="none" stroke="#f8f5ff" strokeWidth="5.8" strokeLinecap="round" />
      </g>
    );
  };

  /* ==================== EARS ==================== */
  const renderEars = () => {
    if (character === 'milo') {
      return (
        <g>
          <g transform="rotate(-14 36 25)">
            <ellipse cx="36" cy="19" rx="9" ry="17.5" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.6" />
            <ellipse cx="36" cy="20" rx="4.8" ry="11.5" fill={`url(#${gEar})`} />
            <ellipse cx="34.5" cy="15" rx="1.7" ry="4.5" fill="#ffd9d4" opacity="0.8" />
          </g>
          <g transform="rotate(14 64 25)">
            <ellipse cx="64" cy="19" rx="9" ry="17.5" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.6" />
            <ellipse cx="64" cy="20" rx="4.8" ry="11.5" fill={`url(#${gEar})`} />
            <ellipse cx="62.5" cy="15" rx="1.7" ry="4.5" fill="#ffd9d4" opacity="0.8" />
          </g>
        </g>
      );
    }
    if (character === 'pip') {
      return (
        <g>
          <path d="M24 41 Q20 20 26 10 Q38 17 46 31 Z" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M26 10 Q23 18 25 26 Q31 20 36 22 Q31 15 26 10 Z" fill="#431a0a" />
          <path d="M28.5 36 Q26 24 29 18.5 Q35 23 41 31 Z" fill={`url(#${gEar})`} />
          <path d="M76 41 Q80 20 74 10 Q62 17 54 31 Z" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M74 10 Q77 18 75 26 Q69 20 64 22 Q69 15 74 10 Z" fill="#431a0a" />
          <path d="M71.5 36 Q74 24 71 18.5 Q65 23 59 31 Z" fill={`url(#${gEar})`} />
        </g>
      );
    }
    if (character === 'koko') {
      return (
        <g>
          {/* Iconic big fluffy round koala ears */}
          <circle cx="24" cy="34" r="14.5" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.7" />
          <circle cx="24.5" cy="34.5" r="8.6" fill={`url(#${gEar})`} />
          <circle cx="76" cy="34" r="14.5" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.7" />
          <circle cx="75.5" cy="34.5" r="8.6" fill={`url(#${gEar})`} />
        </g>
      );
    }
    return (
      <g>
        <path d="M26 42 Q22 23 29 14 Q40 19 47 32 Z" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M30.5 37 Q28.5 26 32 20.5 Q38 25 43 32 Z" fill={`url(#${gEar})`} />
        <path d="M74 42 Q78 23 71 14 Q60 19 53 32 Z" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M69.5 37 Q71.5 26 68 20.5 Q62 25 57 32 Z" fill={`url(#${gEar})`} />
      </g>
    );
  };

  /* ==================== FULL-BODY COSTUME: BODY ==================== */
  const renderCostumeBody = () => {
    switch (costume) {
      case 'warrior': {
        const armor = character === 'pip' ? '#d97706' : '#cbd5e1';
        const trim = character === 'pip' ? '#78350f' : '#475569';
        return (
          <g>
            <path d="M29 63 Q50 58 71 63 L69 83 Q50 89 31 83 Z" fill={armor} stroke={trim} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M32 65 L45 62 L41 81 L32 79 Z" fill="#ffffff" opacity="0.35" />
            <path d="M50 61 V85 M31 73 H69" stroke={`url(#${gGold})`} strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="73" r="5" fill="#dc2626" stroke={`url(#${gGold})`} strokeWidth="2.2" />
            {/* Shoulder pauldrons */}
            <circle cx="30" cy="66" r="6" fill={armor} stroke={trim} strokeWidth="2.2" />
            <circle cx="70" cy="66" r="6" fill={armor} stroke={trim} strokeWidth="2.2" />
          </g>
        );
      }
      case 'paladin':
        return (
          <g>
            <path d="M28 62 Q50 57 72 62 L69 84 Q50 90 31 84 Z" fill="#f8fafc" stroke="#b45309" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M50 61 V86 M30 73 H70" stroke={`url(#${gGold})`} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M50 68 L52.2 72.5 L57 73 L53.4 76.2 L54.4 81 L50 78.4 L45.6 81 L46.6 76.2 L43 73 L47.8 72.5 Z" fill="#fde047" stroke="#92400e" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="29" cy="65" r="6.2" fill={`url(#${gGold})`} stroke="#92400e" strokeWidth="2" />
            <circle cx="71" cy="65" r="6.2" fill={`url(#${gGold})`} stroke="#92400e" strokeWidth="2" />
          </g>
        );
      case 'valkyrie':
        return (
          <g>
            <path d="M29 63 Q50 58 71 63 L69 83 Q50 89 31 83 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M35 63 L50 82 L65 63 Z" fill="#f8fafc" stroke={`url(#${gGold})`} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="50" cy="70" r="4.5" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.5" />
            <circle cx="29" cy="66" r="5.8" fill="#e2e8f0" stroke="#0c4a6e" strokeWidth="2" />
            <circle cx="71" cy="66" r="5.8" fill="#e2e8f0" stroke="#0c4a6e" strokeWidth="2" />
          </g>
        );
      case 'astronaut': {
        const stripe = character === 'pip' ? '#f97316' : character === 'luna' ? '#c084fc' : '#38bdf8';
        return (
          <g>
            <rect x="29" y="61" width="42" height="26" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="2.6" />
            <path d="M30 74 H70" stroke={stripe} strokeWidth="4.4" />
            {/* Chest telemetry panel */}
            <rect x="41" y="66" width="18" height="12" rx="3.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.8" />
            <circle cx="45.5" cy="72" r="2.2" fill="#ef4444" />
            <circle cx="50.5" cy="72" r="2.2" fill="#fbbf24" />
            <circle cx="55.5" cy="72" r="2.2" fill="#22c55e" />
            {/* Collar ring */}
            <ellipse cx="50" cy="62" rx="18" ry="4.5" fill="#cbd5e1" stroke="#334155" strokeWidth="2.2" />
          </g>
        );
      }
      case 'vampire':
        return (
          <g>
            <path d="M30 62 H70 L67 84 Q50 89 33 84 Z" fill="#1f2937" stroke="#09090b" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Crisp white V-shirt */}
            <path d="M40 62 L50 81 L60 62 Z" fill="#fffdf9" stroke="#374151" strokeWidth="1.8" strokeLinejoin="round" />
            {/* Red/plum bowtie + ruby */}
            <path d="M42 63 L50 67 L42 71 Z M58 63 L50 67 L58 71 Z" fill={character === 'luna' ? '#c026d3' : '#dc2626'} stroke="#450a0a" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="50" cy="67" r="2.8" fill={`url(#${gGold})`} stroke="#450a0a" strokeWidth="1.2" />
          </g>
        );
      case 'pirate':
        return (
          <g>
            <path d="M28 62 Q50 58 72 62 L70 84 Q50 89 30 84 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M43 62 H57 V84 H43 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1.8" />
            <path d="M43 68 H57 M43 74 H57" stroke="#1e293b" strokeWidth="2.6" />
            {/* Gold coat buttons + belt */}
            <rect x="30" y="75" width="40" height="5" rx="2" fill="#451a03" />
            <rect x="46.5" y="74.5" width="7" height="6" rx="1.5" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.2" />
            <circle cx="38" cy="67" r="2" fill="#fde047" />
            <circle cx="62" cy="67" r="2" fill="#fde047" />
          </g>
        );
      case 'witch':
        return (
          <g>
            <path d="M31 61 H69 L75 86 Q50 91 25 86 Z" fill="#581c87" stroke="#2e1065" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M31 74 Q50 78 69 74" fill="none" stroke="#f97316" strokeWidth="4.2" />
            <rect x="46.5" y="72.5" width="7" height="6.5" rx="1.5" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.4" />
            <circle cx="37" cy="81" r="1.5" fill="#fde047" />
            <circle cx="62" cy="82" r="1.5" fill="#fde047" />
          </g>
        );
      case 'wizard_costume':
        return (
          <g>
            <path d="M30 61 H70 L74 86 Q50 91 26 86 Z" fill="#4338ca" stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M50 61 V87" stroke={`url(#${gGold})`} strokeWidth="3.8" />
            <path d="M38 72 A4 4 0 1 0 41 78 A3 3 0 1 1 38 72 Z" fill="#fde047" />
            <circle cx="61" cy="70" r="1.7" fill="#fef08a" />
            <circle cx="63" cy="79" r="2" fill="#fde047" />
          </g>
        );
      case 'robin':
        return (
          <g>
            <path d="M29 62 Q50 58 71 62 L71 84 Q50 89 29 84 Z" fill="#15803d" stroke="#052e16" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M33 63 L67 82" stroke="#78350f" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="30" y="74" width="40" height="4.8" rx="2" fill="#78350f" />
            <rect x="46.5" y="73.5" width="7" height="5.8" rx="1.4" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.2" />
          </g>
        );
      case 'fairy':
        return (
          <g>
            <path d="M32 62 H68 L74 85 Q62 81 56 88 Q50 81 44 88 Q38 81 26 85 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M33 64 Q50 70 67 64" fill="none" stroke="#86efac" strokeWidth="3.4" strokeLinecap="round" />
            <circle cx="50" cy="71" r="4" fill="#fde047" stroke="#b45309" strokeWidth="1.3" />
          </g>
        );
      case 'explorer':
        return (
          <g>
            <path d="M29 62 Q50 58 71 62 L70 84 Q50 89 30 84 Z" fill="#d6b47c" stroke="#5c3d1e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M43 62 H57 V84 H43 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1.7" />
            <path d="M33 63 L67 82" stroke="#78350f" strokeWidth="3.8" strokeLinecap="round" />
            <rect x="33" y="72" width="9" height="8" rx="2" fill="#b89358" stroke="#5c3d1e" strokeWidth="1.5" />
            <rect x="58" y="72" width="9" height="8" rx="2" fill="#b89358" stroke="#5c3d1e" strokeWidth="1.5" />
            <circle cx="50" cy="69" r="3" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
          </g>
        );
      default:
        return null;
    }
  };

  /* ==================== FULL-BODY COSTUME: HEADWEAR ==================== */
  const renderCostumeHat = () => {
    switch (costume) {
      case 'warrior': {
        const armor = character === 'pip' ? '#d97706' : '#cbd5e1';
        const trim = character === 'pip' ? '#78350f' : '#475569';
        return (
          <g>
            {/* Red sweeping helmet plume */}
            <path d="M50 24 Q55 6 70 11 Q62 18 64 26 Q57 22 50 24 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" strokeLinejoin="round" />
            {/* Open-face knight visor cap */}
            <path d="M23 40 Q30 22 50 21 Q70 22 77 40 Q62 34 50 36 Q38 34 23 40 Z" fill={armor} stroke={trim} strokeWidth="2.7" strokeLinejoin="round" />
            <path d="M29 36 H71" stroke={`url(#${gGold})`} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M50 22 V35" stroke={`url(#${gGold})`} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      }
      case 'paladin':
        return (
          <g>
            <path d="M26 38 Q30 22 50 20 Q70 22 74 38 Q62 32 50 34 Q38 32 26 38 Z" fill={`url(#${gGold})`} stroke="#92400e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M27 32 L13 21 L22 36 Z M73 32 L87 21 L78 36 Z" fill="#fffdf7" stroke="#b45309" strokeWidth="1.9" strokeLinejoin="round" />
            <circle cx="50" cy="27" r="4" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" />
          </g>
        );
      case 'valkyrie':
        return (
          <g>
            <path d="M24 38 Q30 22 50 21 Q70 22 76 38 Q62 33 50 35 Q38 33 24 38 Z" fill="#e2e8f0" stroke="#0c4a6e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M26 32 L11 19 L19 35 Z M74 32 L89 19 L81 35 Z" fill="#fef9c3" stroke="#0c4a6e" strokeWidth="2" strokeLinejoin="round" />
            <path d="M28 35 H72" stroke={`url(#${gGold})`} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="50" cy="28" r="3.6" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.4" />
          </g>
        );
      case 'pirate':
        return (
          <g>
            <path d="M18 39 Q28 21 50 23 Q72 21 82 39 Q65 34 50 37 Q35 34 18 39 Z" fill="#1e293b" stroke="#09090b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M22 36 Q50 29 78 36" fill="none" stroke={`url(#${gGold})`} strokeWidth="2.6" />
            <path d="M68 25 Q81 12 87 22 Q79 26 72 29 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M50 26 L52 29.8 L56 30.2 L53 32.8 L53.8 36.6 L50 34.6 L46.2 36.6 L47 32.8 L44 30.2 L48 29.8 Z" fill="#fde047" />
          </g>
        );
      case 'witch':
        return (
          <g>
            <ellipse cx="50" cy="36" rx="36" ry="8.5" fill="#4c1d95" stroke="#1e1b4b" strokeWidth="2.6" />
            <path d="M30 35 Q39 14 60 5 Q55 18 70 35 Z" fill="#6b21a8" stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M31 33 Q50 39 69 33" fill="none" stroke="#f97316" strokeWidth="4.4" strokeLinecap="round" />
            <rect x="46.5" y="31.5" width="7" height="6" rx="1.4" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.4" />
            <circle cx="42" cy="24" r="1.5" fill="#fde047" />
            <circle cx="58" cy="18" r="1.8" fill="#fef08a" />
          </g>
        );
      case 'wizard_costume':
        return (
          <g>
            <ellipse cx="50" cy="36.5" rx="34" ry="8.5" fill="#312e81" stroke="#1e1b4b" strokeWidth="2.6" />
            <path d="M30 35 Q42 14 60 5 Q55 18 70 35 Z" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M32 33 Q50 39 68 33" fill="none" stroke={`url(#${gGold})`} strokeWidth="4" strokeLinecap="round" />
            <path d="M49 18 A4.8 4.8 0 1 0 53 25 A3.6 3.6 0 1 1 49 18 Z" fill="#fde047" />
          </g>
        );
      case 'robin':
        return (
          <g>
            <path d="M23 39 Q39 18 73 30 Q68 38 50 36 Q33 35 23 39 Z" fill="#166534" stroke="#052e16" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M63 29 Q78 13 84 18 Q77 25 68 32 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M25 36 Q50 31 71 34" fill="none" stroke="#854d0e" strokeWidth="2.8" />
          </g>
        );
      case 'fairy':
        return (
          <g>
            <path d="M28 33 Q50 25 72 33" fill="none" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
            {[34, 44, 56, 66].map((x, idx) => (
              <g key={x} transform={`translate(${x} ${idx === 1 || idx === 2 ? 28 : 31})`}>
                <circle cx="0" cy="-3" r="2.6" fill={idx % 2 === 0 ? '#f472b6' : '#fef08a'} />
                <circle cx="3" cy="0" r="2.6" fill={idx % 2 === 0 ? '#f9a8d4' : '#fde047'} />
                <circle cx="0" cy="3" r="2.6" fill={idx % 2 === 0 ? '#f472b6' : '#fef08a'} />
                <circle cx="-3" cy="0" r="2.6" fill={idx % 2 === 0 ? '#f9a8d4' : '#fde047'} />
                <circle cx="0" cy="0" r="2.2" fill="#fffdf7" />
              </g>
            ))}
          </g>
        );
      case 'explorer':
        return (
          <g>
            <ellipse cx="50" cy="36" rx="33" ry="8" fill="#c29b61" stroke="#5c3d1e" strokeWidth="2.6" />
            <path d="M30 34 Q36 16 50 18 Q64 16 70 34 Z" fill="#e0c08b" stroke="#5c3d1e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M31 31 Q50 37 69 31" fill="none" stroke="#15803d" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="50" cy="33" r="3.4" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.3" />
          </g>
        );
      default:
        return null;
    }
  };

  /* ==================== FULL-BODY COSTUME: HELD PROPS / DOME ==================== */
  const renderCostumeOverlay = () => {
    if (costume === 'astronaut') {
      return (
        <g pointerEvents="none">
          <circle cx="50" cy="46" r="27.5" fill={`url(#${gGlass})`} stroke="#94a3b8" strokeWidth="3" />
          <path d="M31 35 Q36 25 47 24" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.72" />
          <circle cx="67" cy="33" r="2.2" fill="#ffffff" opacity="0.65" />
        </g>
      );
    }
    if (costume === 'warrior' || costume === 'valkyrie') {
      return (
        <g transform="translate(76 72)">
          <path d="M0 -11 L11 -6 L9 6 Q0 14 -9 6 L-11 -6 Z" fill={costume === 'valkyrie' ? '#0ea5e9' : '#b91c1c'} stroke={`url(#${gGold})`} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M0 -5 L1.8 -1 L6 -0.6 L2.9 2 L3.8 6 L0 3.8 L-3.8 6 L-2.9 2 L-6 -0.6 L-1.8 -1 Z" fill="#fef08a" />
        </g>
      );
    }
    if (costume === 'witch') {
      return (
        <g transform="translate(77 68) rotate(22)">
          <rect x="-1.6" y="-20" width="3.2" height="32" rx="1.6" fill="#92400e" stroke="#451a03" strokeWidth="1.4" />
          <path d="M-4 11 H4 L9 24 Q0 27 -9 24 Z" fill="#facc15" stroke="#854d0e" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M-4.5 11 H4.5" stroke="#dc2626" strokeWidth="2.6" />
        </g>
      );
    }
    if (costume === 'fairy' || costume === 'wizard_costume') {
      return (
        <g transform="translate(78 65) rotate(18)">
          <rect x="-1.4" y="-6" width="2.8" height="24" rx="1.4" fill={costume === 'fairy' ? '#f472b6' : '#92400e'} stroke="#451a03" strokeWidth="1.3" />
          <path d="M0 -14 L2.6 -8.4 L8.8 -7.8 L4.1 -3.8 L5.4 2.2 L0 -0.8 L-5.4 2.2 L-4.1 -3.8 L-8.8 -7.8 L-2.6 -8.4 Z" fill="#fef08a" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      );
    }
    if (costume === 'explorer') {
      return (
        <g transform="translate(77 70)">
          <circle cx="0" cy="0" r="8" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="2.2" />
          <circle cx="0" cy="0" r="5" fill="#fffbeb" />
          <path d="M0 -4 L2.2 0 L0 4 L-2.2 0 Z" fill="#ef4444" />
        </g>
      );
    }
    return null;
  };

  /* ==================== MIX-AND-MATCH OUTFITS ==================== */
  const renderOutfitBody = () => {
    if (hasCostume) return renderCostumeBody();
    switch (outfit.outfit) {
      case 'overalls':
        return (
          <g>
            <path d="M30 67 H70 V79 Q70 88 50 88 Q30 88 30 79 Z" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="34" y="59" width="7.2" height="14" rx="3" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.1" />
            <rect x="58.8" y="59" width="7.2" height="14" rx="3" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.1" />
            <path d="M43 72 H57 V79 Q57 82 50 82 Q43 82 43 79 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.9" />
            <circle cx="37.6" cy="70" r="2.6" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.1" />
            <circle cx="62.4" cy="70" r="2.6" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.1" />
          </g>
        );
      case 'ranger_vest':
      case 'forest_tunic':
        return (
          <g>
            <path d="M29 63 Q50 58 71 63 L70 83 Q50 88 30 83 Z" fill={outfit.outfit === 'forest_tunic' ? '#16a34a' : '#65a30d'} stroke="#1a2e05" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M49 62 V85" stroke="#fef3c7" strokeWidth="2.4" />
            <rect x="30" y="75" width="40" height="4.5" rx="2" fill="#78350f" />
            <rect x="46.5" y="74.5" width="7" height="5.5" rx="1.4" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.2" />
          </g>
        );
      case 'sailor_shirt':
        return (
          <g>
            <path d="M29 63 Q50 59 71 63 L69 83 Q50 88 31 83 Z" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M30 70 H70 M30 76 H70 M32 82 H68" stroke="#1d4ed8" strokeWidth="3" />
            <path d="M36 62 L50 71 L64 62 Z" fill="#1e3a8a" />
          </g>
        );
      case 'royal_tunic':
        return (
          <g>
            <path d="M29 63 Q50 58 71 63 L68 83 Q50 89 32 83 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M50 61 V85 M31 73 H69" stroke={`url(#${gGold})`} strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="73" r="4.8" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.6" />
          </g>
        );
      case 'sweater':
        return (
          <g>
            <ellipse cx="50" cy="72" rx="22" ry="16" fill="#a78bfa" stroke="#4c1d95" strokeWidth="2.6" />
            <path d="M32 80 Q50 85 68 80" fill="none" stroke="#6d28d9" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 67.5 L52.2 72.1 L57.2 72.6 L53.4 76 L54.5 81 L50 78.3 L45.5 81 L46.6 76 L42.8 72.6 L47.8 72.1 Z" fill={`url(#${gGold})`} stroke="#854d0e" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        );
      case 'detective_coat':
        return (
          <g>
            <path d="M29 62 Q50 58 71 62 L71 85 Q50 89 29 85 Z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M40 62 L50 72 L60 62" fill="#fef3c7" stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="30" y="74" width="40" height="4.5" rx="2" fill="#92400e" />
            <circle cx="46" cy="79" r="1.8" fill="#451a03" />
            <circle cx="54" cy="79" r="1.8" fill="#451a03" />
          </g>
        );
      case 'noble_doublet':
        return (
          <g>
            <path d="M29 62 Q50 58 71 62 L69 84 Q50 89 31 84 Z" fill="#881337" stroke="#4c0519" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M50 62 V85" stroke={`url(#${gGold})`} strokeWidth="3.6" />
            <circle cx="43" cy="69" r="2" fill="#fde047" />
            <circle cx="57" cy="69" r="2" fill="#fde047" />
            <circle cx="43" cy="77" r="2" fill="#fde047" />
            <circle cx="57" cy="77" r="2" fill="#fde047" />
          </g>
        );
      case 'ribbon_dress':
        return (
          <g>
            <path d="M31 62 H69 L75 86 Q50 91 25 86 Z" fill="#fb7185" stroke="#9f1239" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M30 74 Q50 78 70 74" fill="none" stroke="#fff1f2" strokeWidth="3.5" />
            <circle cx="50" cy="75" r="3.6" fill="#fef08a" stroke="#b45309" strokeWidth="1.2" />
          </g>
        );
      case 'cloud_sweater':
        return (
          <g>
            <ellipse cx="50" cy="72" rx="22" ry="16" fill="#7dd3fc" stroke="#0369a1" strokeWidth="2.5" />
            <g fill="#ffffff">
              <circle cx="43" cy="74" r="5" />
              <circle cx="50" cy="71" r="6" />
              <circle cx="57" cy="74" r="5" />
            </g>
          </g>
        );
      case 'star_dress':
        return (
          <g>
            <path d="M31 62 H69 L75 86 Q50 91 25 86 Z" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M50 69 L52.2 73.5 L57 74 L53.4 77.2 L54.4 82 L50 79.4 L45.6 82 L46.6 77.2 L43 74 L47.8 73.5 Z" fill="#fef08a" />
            <circle cx="35" cy="78" r="1.8" fill="#fef08a" />
            <circle cx="65" cy="80" r="1.8" fill="#fef08a" />
          </g>
        );
      case 'royal_gown':
        return (
          <g>
            <path d="M31 62 H69 L76 86 Q50 92 24 86 Z" fill={`url(#${gRoyal})`} stroke="#4c0519" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M27 83 Q50 88 73 83" fill="none" stroke={`url(#${gGold})`} strokeWidth="4" strokeLinecap="round" />
            <path d="M40 62 L50 76 L60 62 Z" fill="#fffdf7" stroke={`url(#${gGold})`} strokeWidth="2" />
          </g>
        );
      case 'safari_vest':
        return (
          <g>
            <path d="M29 63 Q50 58 71 63 L70 84 Q50 88 30 84 Z" fill="#d4b178" stroke="#5c3d1e" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M44 62 H56 V84 H44 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1.7" />
            <rect x="33" y="72" width="8.5" height="7" rx="2" fill="#b38e54" stroke="#5c3d1e" strokeWidth="1.4" />
            <rect x="58.5" y="72" width="8.5" height="7" rx="2" fill="#b38e54" stroke="#5c3d1e" strokeWidth="1.4" />
          </g>
        );
      case 'cozy_hoodie':
        return (
          <g>
            <ellipse cx="50" cy="72" rx="22" ry="16" fill="#2dd4bf" stroke="#0f766e" strokeWidth="2.6" />
            <path d="M50 60 V86" stroke="#ccfbf1" strokeWidth="2.4" />
            <path d="M36 74 Q50 80 64 74" fill="none" stroke="#14b8a6" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'rail_jacket':
        return (
          <g>
            <path d="M29 62 Q50 58 71 62 L70 84 Q50 88 30 84 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M30 74 H70" stroke={`url(#${gGold})`} strokeWidth="4.2" />
            <path d="M50 62 V85" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        );
      case 'jungle_poncho':
        return (
          <g>
            <path d="M24 62 H76 L80 81 L65 87 L50 82 L35 87 L20 81 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M26 73 L50 78 L74 73" fill="none" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="50" cy="69" r="3" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.2" />
          </g>
        );
      default:
        return null;
    }
  };

  /* ==================== MIX-AND-MATCH SCARVES / BOWS ==================== */
  const renderScarf = () => {
    if (hasCostume) return null;
    switch (outfit.scarf) {
      case 'ocean':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M41 69 L37 83 Q42 84 48 80 L49 70 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
      case 'meadow_band':
        return (
          <g>
            <path d="M30 61 Q50 69 70 61 L50 79 Z" fill="#4ade80" stroke="#166534" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="50" cy="69" r="2.2" fill="#dcfce7" />
          </g>
        );
      case 'autumn_scarf':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#4d7c0f" stroke="#1a2e05" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M42 69 L38 82 Q44 83 49 79 L49 70 Z" fill="#65a30d" stroke="#1a2e05" strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M39 76 H48" stroke="#fef08a" strokeWidth="2" />
          </g>
        );
      case 'tartan_scarf':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#b91c1c" stroke="#450a0a" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M37 64 V70 M45 66 V72 M55 66 V72 M63 64 V70" stroke="#fde047" strokeWidth="1.8" />
            <path d="M41 69 L37 83 L48 79 L49 70 Z" fill="#dc2626" stroke="#450a0a" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
      case 'berry_scarf':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#ec4899" stroke="#831843" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M42 69 L39 81 Q44 82 49 79 L49 70 Z" fill="#f472b6" stroke="#831843" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
      case 'lavender_bow':
        return (
          <g>
            <path d="M34 62 Q50 70 66 62" fill="none" stroke="#a855f7" strokeWidth="4.6" strokeLinecap="round" />
            <path d="M39 63 L50 67 L39 73 Z M61 63 L50 67 L61 73 Z" fill="#e879f9" stroke="#6b21a8" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="50" cy="67" r="3.4" fill="#fde047" stroke="#6b21a8" strokeWidth="1.5" />
          </g>
        );
      case 'rainbow':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#fb7185" stroke="#4c1d95" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M33 65 Q50 72 67 65" fill="none" stroke="#fde047" strokeWidth="2.6" />
            <path d="M35 68.5 Q50 73.5 65 68.5" fill="none" stroke="#4ade80" strokeWidth="2.2" />
            <path d="M41 70 L37 83 L49 79 L48 70 Z" fill="#c084fc" stroke="#4c1d95" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
      case 'eucalyptus_scarf':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M35 65 Q50 71 65 65" fill="none" stroke="#bbf7d0" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M42 69 L38 82 Q44 83 49 79 L49 70 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M39 76 H48" stroke="#fef08a" strokeWidth="2" />
          </g>
        );
      case 'teal_bandana':
        return (
          <g>
            <path d="M30 61 Q50 69 70 61 L50 79 Z" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="50" cy="69" r="2.2" fill="#ccfbf1" />
          </g>
        );
      case 'sunset_scarf':
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M33 66 Q50 72 67 66" fill="none" stroke="#ef4444" strokeWidth="2.5" />
            <path d="M42 69 L38 83 L49 79 L49 70 Z" fill="#fb923c" stroke="#92400e" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
      case 'vampire_cape':
      case 'vampire_cloak':
      case 'knight_cape':
      case 'hero_cape':
      case 'wizard_cloak':
      case 'fairy_wings':
      case 'bat_cape':
      case 'outback_cape':
      case 'star_cape':
        return (
          <g>
            <circle cx="50" cy="66" r="4.6" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.8" />
            <circle cx="50" cy="66" r="2.1" fill={outfit.scarf === 'knight_cape' ? '#38bdf8' : outfit.scarf === 'outback_cape' ? '#16a34a' : '#ef4444'} />
          </g>
        );
      default:
        return (
          <g>
            <path d="M31 61 Q50 71 69 61 Q70 69 50 74 Q30 69 31 61 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M37 64 V70 M44 66 V72 M56 66 V72 M63 64 V70" stroke="#fed7aa" strokeWidth="2" strokeLinecap="round" />
            <path d="M42 69 L38 82 Q44 83 49 79 L49 70 Z" fill="#fb923c" stroke="#7c2d12" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
    }
  };

  /* ==================== MIX-AND-MATCH HATS ==================== */
  const renderHat = () => {
    if (hasCostume) return renderCostumeHat();
    switch (outfit.hat) {
      case 'sunhat':
        return (
          <g>
            <ellipse cx="50" cy="36.5" rx="35" ry="9" fill="#facc15" stroke="#854d0e" strokeWidth="2.6" />
            <path d="M30 35 Q50 13 70 35 Z" fill="#fde047" stroke="#854d0e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M32 32.5 Q50 38.5 68 32.5" fill="none" stroke="#ef4444" strokeWidth="4.4" strokeLinecap="round" />
            <path d="M63 32 Q69 27 72 32 Q69 36 63 32 Z" fill="#f87171" stroke="#991b1b" strokeWidth="1.5" />
          </g>
        );
      case 'pirate_hat':
        return (
          <g>
            <path d="M18 39 Q28 21 50 23 Q72 21 82 39 Q65 34 50 37 Q35 34 18 39 Z" fill="#1e293b" stroke="#09090b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M22 36 Q50 29 78 36" fill="none" stroke={`url(#${gGold})`} strokeWidth="2.4" />
            <path d="M50 26 L52 29.8 L56 30.2 L53 32.8 L53.8 36.6 L50 34.6 L46.2 36.6 L47 32.8 L44 30.2 L48 29.8 Z" fill="#fde047" />
          </g>
        );
      case 'knight_helm':
        return (
          <g>
            <path d="M50 24 Q55 6 70 11 Q62 18 64 26 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" strokeLinejoin="round" />
            <path d="M24 40 Q30 22 50 21 Q70 22 76 40 Q62 34 50 36 Q38 34 24 40 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M29 36 H71" stroke={`url(#${gGold})`} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );
      case 'astro_helmet':
      case 'space_bubble':
        return (
          <g pointerEvents="none">
            <circle cx="50" cy="46" r="27.5" fill={`url(#${gGlass})`} stroke={outfit.hat === 'space_bubble' ? '#c084fc' : '#94a3b8'} strokeWidth="3" />
            <path d="M31 35 Q36 25 47 24" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.72" />
          </g>
        );
      case 'dragon_hood':
        return (
          <g>
            <path d="M22 40 Q30 19 50 18 Q70 19 78 40 Q64 33 50 35 Q36 33 22 40 Z" fill="#10b981" stroke="#065f46" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M34 22 L28 11 L40 19 Z M66 22 L72 11 L60 19 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M46 19 L50 10 L54 19 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        );
      case 'acorn_cap':
        return (
          <g>
            <path d="M50 22 Q52 13 58 14" fill="none" stroke="#451a03" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M24 38 Q32 20 50 19 Q68 20 76 38 Q62 32 50 34 Q38 32 24 38 Z" fill="#92400e" stroke="#451a03" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M30 33 L36 24 M42 32 L45 22 M58 32 L55 22 M70 33 L64 24" stroke="#78350f" strokeWidth="1.8" opacity="0.55" />
          </g>
        );
      case 'cozy_beanie':
        return (
          <g>
            <circle cx="50" cy="14" r="6" fill="#fef08a" stroke="#0f766e" strokeWidth="2" />
            <path d="M26 37 Q32 16 50 16 Q68 16 74 37 Z" fill="#14b8a6" stroke="#115e59" strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="24" y="31" width="52" height="8" rx="4" fill="#2dd4bf" stroke="#115e59" strokeWidth="2.4" />
          </g>
        );
      case 'detective_cap':
        return (
          <g>
            <path d="M24 37 Q34 18 50 18 Q66 18 76 37 Z" fill="#b45309" stroke="#451a03" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M20 38 Q50 31 80 38 Q65 41 50 40 Q35 41 20 38 Z" fill="#78350f" stroke="#451a03" strokeWidth="2.2" />
            <path d="M34 25 H66 M44 19 V34 M56 19 V34" stroke="#fef3c7" strokeWidth="1.4" opacity="0.5" />
          </g>
        );
      case 'wizard':
        return (
          <g>
            <ellipse cx="50" cy="37" rx="33" ry="8.5" fill="#4338ca" stroke="#1e1b4b" strokeWidth="2.6" />
            <path d="M30 35 Q42 14 58 6 Q55 18 70 35 Z" fill="#6366f1" stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M32 33 Q50 39 68 33" fill="none" stroke={`url(#${gGold})`} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M49 18 A4.8 4.8 0 1 0 53 25 A3.6 3.6 0 1 1 49 18 Z" fill="#fde047" />
          </g>
        );
      case 'viking_helm':
        return (
          <g>
            <path d="M27 32 Q12 24 14 10 Q23 19 32 26 Z M73 32 Q88 24 86 10 Q77 19 68 26 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M25 38 Q32 20 50 20 Q68 20 75 38 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M26 34 H74" stroke={`url(#${gGold})`} strokeWidth="3.6" strokeLinecap="round" />
          </g>
        );
      case 'crown':
      case 'star_crown':
        return (
          <g>
            <path d="M28 36 L32 14 L43 25 L50 9 L57 25 L68 14 L72 36 Z" fill={`url(#${gGold})`} stroke="#854d0e" strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="50" cy="9" r="3" fill={outfit.hat === 'star_crown' ? '#e879f9' : '#fffdf0'} stroke="#854d0e" strokeWidth="1.4" />
            <circle cx="50" cy="27" r="4" fill={outfit.hat === 'star_crown' ? '#a855f7' : '#ef4444'} stroke="#4c1d95" strokeWidth="1.5" />
          </g>
        );
      case 'blossom_beret':
        return (
          <g>
            <path d="M24 35 Q33 17 60 20 Q76 23 73 36 Q55 31 24 35 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="46" cy="20" r="3.4" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.5" />
          </g>
        );
      case 'daisy_crown':
        return (
          <g>
            <path d="M28 33 Q50 26 72 33" fill="none" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
            {[34, 44, 56, 66].map((x) => (
              <g key={x} transform={`translate(${x} ${x === 44 || x === 56 ? 29 : 32})`}>
                <circle cx="0" cy="-3.2" r="2.7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="3.2" cy="0" r="2.7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="3.2" r="2.7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="-3.2" cy="0" r="2.7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="2.3" fill="#fbbf24" />
              </g>
            ))}
          </g>
        );
      case 'witch_hat':
        return (
          <g>
            <ellipse cx="50" cy="36" rx="35" ry="8.5" fill="#4c1d95" stroke="#1e1b4b" strokeWidth="2.6" />
            <path d="M30 35 Q39 14 60 5 Q55 18 70 35 Z" fill="#6b21a8" stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M31 33 Q50 39 69 33" fill="none" stroke="#f97316" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="46.5" y="31.5" width="7" height="6" rx="1.4" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.4" />
          </g>
        );
      case 'fairy_tiara':
        return (
          <g>
            <path d="M30 33 Q40 20 50 15 Q60 20 70 33 Q58 29 50 31 Q42 29 30 33 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" strokeLinejoin="round" />
            <path d="M50 16 L53 23 L50 28 L47 23 Z" fill="#e879f9" stroke="#6b21a8" strokeWidth="1.3" />
          </g>
        );
      case 'eucalyptus_cap':
        return (
          <g>
            <path d="M24 38 Q32 20 50 19 Q68 20 76 38 Q62 32 50 34 Q38 32 24 38 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M50 20 Q56 11 63 14 Q57 20 50 20 Z" fill="#86efac" stroke="#14532d" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M28 34 Q50 29 72 34" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'bush_hat':
        return (
          <g>
            <ellipse cx="50" cy="36.5" rx="34" ry="8" fill="#a3e635" stroke="#3f6212" strokeWidth="2.5" />
            <path d="M31 35 Q40 16 50 17 Q60 16 69 35 Z" fill="#84cc16" stroke="#3f6212" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M32 32 Q50 37 68 32" fill="none" stroke="#92400e" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        );
      case 'explorer_hat':
        return (
          <g>
            <ellipse cx="50" cy="36" rx="33" ry="8" fill="#c29b61" stroke="#5c3d1e" strokeWidth="2.6" />
            <path d="M30 34 Q36 16 50 18 Q64 16 70 34 Z" fill="#e0c08b" stroke="#5c3d1e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M31 31 Q50 37 69 31" fill="none" stroke="#15803d" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        );
      case 'leaf_crown':
        return (
          <g>
            <path d="M26 34 Q50 23 74 34" fill="none" stroke="#15803d" strokeWidth="3.2" strokeLinecap="round" />
            {[32, 42, 50, 58, 68].map((x, idx) => (
              <ellipse
                key={x}
                cx={x}
                cy={idx === 2 ? 26 : idx === 1 || idx === 3 ? 28 : 31}
                rx="5.2"
                ry="2.9"
                transform={`rotate(${(idx - 2) * 24} ${x} ${idx === 2 ? 26 : 29})`}
                fill={idx === 2 ? '#fde047' : '#4ade80'}
                stroke="#14532d"
                strokeWidth="1.4"
              />
            ))}
          </g>
        );
      case 'koala_helmet':
        return (
          <g>
            <path d="M24 40 Q30 18 50 18 Q70 18 76 40 Q62 34 50 36 Q38 34 24 40 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M46 18 H54 V36 H46 Z" fill="#ffffff" />
            <path d="M30 35 Q50 31 70 35" fill="none" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'sun_visor':
        return (
          <g>
            <path d="M24 37 Q50 28 76 37" fill="none" stroke="#06b6d4" strokeWidth="6" strokeLinecap="round" />
            <path d="M28 36 Q52 46 78 39 Q64 31 28 36 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );
      default:
        return (
          <g>
            <path d="M27 33 Q20 26 17 22" fill="none" stroke="#367a29" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="20" cy="26" rx="4.2" ry="2.2" transform="rotate(-35 20 26)" fill="#7ad95c" stroke="#2c6b24" strokeWidth="1.4" />
            <path d="M73 33 Q80 26 83 22" fill="none" stroke="#367a29" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="80" cy="26" rx="4.2" ry="2.2" transform="rotate(35 80 26)" fill="#7ad95c" stroke="#2c6b24" strokeWidth="1.4" />
            <path d="M20 40 Q32 23 50 22 Q68 23 80 40 Q67 34 50 36.5 Q33 34 20 40 Z" fill={`url(#${gLeaf})`} stroke="#26611e" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M50 29 Q39 30 31 35 M50 29 Q61 30 69 35" fill="none" stroke="#a6f587" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M50 23 Q48 16 42 15 Q46 21 50 23 Z" fill="#82de62" stroke="#26611e" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M50 23 Q52 16 58 15 Q54 21 50 23 Z" fill="#9ae878" stroke="#26611e" strokeWidth="1.7" strokeLinejoin="round" />
          </g>
        );
    }
  };

  /* ==================== MIX-AND-MATCH ACCESSORIES ==================== */
  const renderAccessory = () => {
    if (hasCostume) return renderCostumeOverlay();
    switch (outfit.accessory) {
      case 'shades':
        if (lookingUp) return null;
        return (
          <g>
            <rect x="29" y="40.5" width="18" height="12" rx="5.5" fill="#1e293b" stroke="#0f172a" strokeWidth="2.3" />
            <rect x="53" y="40.5" width="18" height="12" rx="5.5" fill="#1e293b" stroke="#0f172a" strokeWidth="2.3" />
            <path d="M47 45 Q50 43.2 53 45" fill="none" stroke={`url(#${gGold})`} strokeWidth="3" strokeLinecap="round" />
            <path d="M33 48.5 L38 42.5 M57 48.5 L62 42.5" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          </g>
        );
      case 'round_glasses':
        if (lookingUp) return null;
        return (
          <g fill="rgba(255,255,255,0.2)" stroke="#b45309" strokeWidth="2.4">
            <circle cx="40.5" cy="46.2" r="7.4" />
            <circle cx="59.5" cy="46.2" r="7.4" />
            <path d="M47.9 45.6 Q50 44.2 52.1 45.6" fill="none" />
          </g>
        );
      case 'heart_glasses':
        if (lookingUp) return null;
        return (
          <g stroke="#be123c" strokeWidth="2.2" fill="rgba(244,63,94,0.35)">
            <path d="M40.5 52 C32 46 31 39 36.2 39 C38.5 39 40 40.5 40.5 42 C41 40.5 42.5 39 44.8 39 C50 39 49 46 40.5 52 Z" />
            <path d="M59.5 52 C51 46 50 39 55.2 39 C57.5 39 59 40.5 59.5 42 C60 40.5 61.5 39 63.8 39 C69 39 68 46 59.5 52 Z" />
            <path d="M47.5 43.5 H52.5" fill="none" />
          </g>
        );
      case 'flower':
        return (
          <g transform="translate(30 33)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse key={deg} cx="0" cy="-5.6" rx="3.2" ry="4.7" fill="#fffdf8" stroke="#94a3b8" strokeWidth="0.9" transform={`rotate(${deg})`} />
            ))}
            <circle cx="0" cy="0" r="3.6" fill={`url(#${gGold})`} stroke="#92400e" strokeWidth="1.1" />
          </g>
        );
      case 'clover_pin':
        return (
          <g transform="translate(30 33)">
            <circle cx="-3.5" cy="-2.5" r="4" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
            <circle cx="3.5" cy="-2.5" r="4" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
            <circle cx="0" cy="3.5" r="4" fill="#22c55e" stroke="#166534" strokeWidth="1.2" />
            <circle cx="0" cy="-0.5" r="1.8" fill="#fef08a" />
          </g>
        );
      case 'maple_pin':
        return (
          <g transform="translate(30 33)">
            <path d="M0 -7 L3 -2 L8 -3 L5 2 L7 6 L1 4 L0 8 L-1 4 L-7 6 L-5 2 L-8 -3 L-3 -2 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        );
      case 'wood_shield':
        return (
          <g transform="translate(76 72)">
            <path d="M0 -11 L10 -6 L8 6 Q0 13 -8 6 L-10 -6 Z" fill="#b45309" stroke="#451a03" strokeWidth="2.3" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="3.5" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="1.2" />
          </g>
        );
      case 'carrot_wand':
        return (
          <g transform="translate(77 65) rotate(18)">
            <rect x="-1.4" y="-4" width="2.8" height="22" rx="1.4" fill="#92400e" stroke="#451a03" strokeWidth="1.2" />
            <path d="M-5 -5 Q0 -19 5 -5 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M0 -16 L-4 -20 M0 -16 L4 -20" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'star_wand':
        return (
          <g transform="translate(77 65) rotate(18)">
            <rect x="-1.4" y="-5" width="2.8" height="23" rx="1.4" fill="#f472b6" stroke="#831843" strokeWidth="1.2" />
            <path d="M0 -14 L2.6 -8.4 L8.8 -7.8 L4.1 -3.8 L5.4 2.2 L0 -0.8 L-5.4 2.2 L-4.1 -3.8 L-8.8 -7.8 L-2.6 -8.4 Z" fill="#fef08a" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        );
      case 'mini_broom':
        return (
          <g transform="translate(77 68) rotate(22)">
            <rect x="-1.6" y="-19" width="3.2" height="30" rx="1.6" fill="#92400e" stroke="#451a03" strokeWidth="1.3" />
            <path d="M-4 10 H4 L8.5 22 Q0 25 -8.5 22 Z" fill="#facc15" stroke="#854d0e" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M-4 10 H4" stroke="#dc2626" strokeWidth="2.4" />
          </g>
        );
      case 'magnifier':
        return (
          <g transform="translate(75 69) rotate(-22)">
            <rect x="-1.8" y="4" width="3.6" height="12" rx="1.8" fill="#78350f" />
            <circle cx="0" cy="-2" r="7" fill="rgba(186,230,253,0.65)" stroke={`url(#${gGold})`} strokeWidth="2.6" />
          </g>
        );
      case 'magic_tome':
        return (
          <g transform="translate(74 72) rotate(-10)">
            <rect x="-8" y="-10" width="16" height="20" rx="3" fill="#4338ca" stroke="#1e1b4b" strokeWidth="2.2" />
            <path d="M-5 -10 V10" stroke={`url(#${gGold})`} strokeWidth="2.2" />
            <circle cx="1.5" cy="0" r="3" fill="#fde047" />
          </g>
        );
      case 'moon_purse':
        return (
          <g transform="translate(72 74)">
            <path d="M-7 -2 A7.5 7.5 0 1 0 7 -2 A5 5 0 1 1 -7 -2 Z" fill={`url(#${gGold})`} stroke="#854d0e" strokeWidth="1.8" />
          </g>
        );
      case 'eucalyptus_pin':
        return (
          <g transform="translate(31 33)">
            <ellipse cx="-3" cy="-2" rx="4.5" ry="2.6" transform="rotate(-25 -3 -2)" fill="#4ade80" stroke="#166534" strokeWidth="1.3" />
            <ellipse cx="3.5" cy="1" rx="4.5" ry="2.6" transform="rotate(28 3.5 1)" fill="#86efac" stroke="#166534" strokeWidth="1.3" />
          </g>
        );
      case 'compass':
        return (
          <g transform="translate(77 70)">
            <circle cx="0" cy="0" r="8" fill={`url(#${gGold})`} stroke="#78350f" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="5" fill="#fffbeb" />
            <path d="M0 -4 L2.2 0 L0 4 L-2.2 0 Z" fill="#ef4444" />
          </g>
        );
      case 'boomerang':
        return (
          <g transform="translate(78 69) rotate(-18)">
            <path d="M-8 -8 Q2 -10 8 8 Q1 6 -4 -2 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-1 -6 L3 1" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'star_basket':
        return (
          <g transform="translate(76 72)">
            <path d="M-8 -2 Q0 -12 8 -2" fill="none" stroke="#92400e" strokeWidth="2.2" />
            <path d="M-9 -2 H9 L7 9 H-7 Z" fill="#d97706" stroke="#78350f" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="-3" cy="-2" r="2.6" fill="#fde047" />
            <circle cx="3" cy="-2.6" r="2.6" fill="#fef08a" />
          </g>
        );
      case 'aviator_goggles':
        if (lookingUp) return null;
        return (
          <g>
            <path d="M27 45 H73" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="40.5" cy="46" r="7.5" fill="rgba(56,189,248,0.45)" stroke={`url(#${gGold})`} strokeWidth="2.8" />
            <circle cx="59.5" cy="46" r="7.5" fill="rgba(56,189,248,0.45)" stroke={`url(#${gGold})`} strokeWidth="2.8" />
            <path d="M48 45 Q50 43.2 52 45" fill="none" stroke={`url(#${gGold})`} strokeWidth="2.5" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-full w-full drop-shadow-[0_4px_6px_rgba(62,40,18,0.22)] ${
        celebrating ? 'animate-happy-bounce' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gHead} cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor={s.furLight} />
          <stop offset="66%" stopColor={s.furMain} />
          <stop offset="100%" stopColor={s.furShade} />
        </radialGradient>
        <radialGradient id={gBody} cx="40%" cy="28%" r="74%">
          <stop offset="0%" stopColor={s.furLight} />
          <stop offset="64%" stopColor={s.furMain} />
          <stop offset="100%" stopColor={s.furShade} />
        </radialGradient>
        <linearGradient id={gEar} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.innerEarTop} />
          <stop offset="100%" stopColor={s.innerEarBot} />
        </linearGradient>
        <linearGradient id={gEye} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.eyeTop} />
          <stop offset="62%" stopColor={s.eyeMid} />
          <stop offset="100%" stopColor={s.eyeBot} />
        </linearGradient>
        <linearGradient id={gBoot} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.bootTop} />
          <stop offset="100%" stopColor={s.bootBot} />
        </linearGradient>
        <radialGradient id={gCheek} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={s.cheek} stopOpacity="0.92" />
          <stop offset="100%" stopColor={s.cheek} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gGold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={gLeaf} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8ce86b" />
          <stop offset="100%" stopColor="#45a838" />
        </linearGradient>
        <linearGradient id={gRoyal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <radialGradient id={gGlass} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#bae6fd" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.34" />
        </radialGradient>
        <linearGradient id={gWing} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#e9d5ff" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#fbcfe8" stopOpacity="0.88" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="50" cy="90.5" rx={25 * shadowScale} ry={6 * shadowScale} fill="rgba(54, 36, 18, 0.2)" />

      <g transform={`translate(50 ${52 + bobY}) scale(${flipX} ${pushing ? 0.94 : 1}) rotate(${leanDeg}) translate(-50 -52)`}>
        {renderBackGear()}
        {renderEars()}
        {renderTail()}

        {/* Rounded cozy torso */}
        <ellipse cx="50" cy="71.5" rx="21.5" ry="16.8" fill={`url(#${gBody})`} stroke={s.stroke} strokeWidth="2.7" />
        {!hasCostume && outfit.outfit === 'none' && (
          <ellipse cx="50" cy="74.8" rx="12.5" ry="10" fill={s.belly} opacity="0.95" />
        )}
        {renderOutfitBody()}

        {/* Sculpted storybook boots / paws (animated stride while running!) */}
        <g>
          <ellipse cx={leftFootX} cy={leftFootY} rx="8.2" ry="5.5" fill={`url(#${gBoot})`} stroke={s.bootStroke} strokeWidth="2.4" />
          <ellipse cx={leftFootX - 1.8} cy={leftFootY - 2} rx="2.8" ry="1.2" fill="#ffffff" opacity="0.28" />
          <path d={`M${leftFootX - 6.5} ${leftFootY + 2} Q${leftFootX} ${leftFootY + 4.8} ${leftFootX + 6.5} ${leftFootY + 2}`} fill="none" stroke={s.bootSole} strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx={rightFootX} cy={rightFootY} rx="8.2" ry="5.5" fill={`url(#${gBoot})`} stroke={s.bootStroke} strokeWidth="2.4" />
          <ellipse cx={rightFootX - 1.8} cy={rightFootY - 2} rx="2.8" ry="1.2" fill="#ffffff" opacity="0.28" />
          <path d={`M${rightFootX - 6.5} ${rightFootY + 2} Q${rightFootX} ${rightFootY + 4.8} ${rightFootX + 6.5} ${rightFootY + 2}`} fill="none" stroke={s.bootSole} strokeWidth="2.1" strokeLinecap="round" />
        </g>

        {renderScarf()}

        {/* Cozy plush arms (animated pump while running!) */}
        {pushing ? (
          <ellipse cx="72" cy="68" rx="8" ry="5.2" fill={`url(#${gBody})`} stroke={s.stroke} strokeWidth="2.5" />
        ) : (
          <>
            <ellipse cx="29" cy="69" rx="6.2" ry="4.5" transform={`rotate(${leftArmRot} 29 69)`} fill={`url(#${gBody})`} stroke={s.stroke} strokeWidth="2.4" />
            <ellipse cx="71" cy="69" rx="6.2" ry="4.5" transform={`rotate(${rightArmRot} 71 69)`} fill={`url(#${gBody})`} stroke={s.stroke} strokeWidth="2.4" />
          </>
        )}

        {/* Chubby storybook head with soft cheek silhouette & tiny side fur tufts */}
        <path
          d="M24 48 C24 31.5 36 25.5 50 25.5 C64 25.5 76 31.5 76 48 C76 61.5 65.5 68 50 68 C34.5 68 24 61.5 24 48 Z"
          fill={`url(#${gHead})`}
          stroke={s.stroke}
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        {character !== 'pip' && !lookingUp && (
          <path d="M45 27 Q47.5 22 50 26.5 Q52.5 21.8 55 27" fill={`url(#${gHead})`} stroke={s.stroke} strokeWidth="1.7" strokeLinecap="round" />
        )}
        {character === 'pip' && !lookingUp && (
          <path d="M25.5 49.5 Q38 45 50 56 Q62 45 74.5 49.5 Q70.5 65.5 50 67.3 Q29.5 65.5 25.5 49.5 Z" fill="#fff5e4" />
        )}

        {/* Expressive Storybook Face */}
        {!lookingUp && (
          <g transform={`translate(${facing === 'RIGHT' || facing === 'LEFT' ? 3.2 : 0} ${lookingDown ? 1.4 : 0})`}>
            {/* Soft airbrushed cheeks */}
            <ellipse cx="34.5" cy="53.5" rx="7" ry="4.6" fill={`url(#${gCheek})`} />
            <ellipse cx="65.5" cy="53.5" rx="7" ry="4.6" fill={`url(#${gCheek})`} />

            {character === 'luna' && (
              <g stroke={s.stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
                <path d="M20.5 50.5 L30 52 M21.5 55.8 L30.5 55" />
                <path d="M79.5 50.5 L70 52 M78.5 55.8 L69.5 55" />
              </g>
            )}

            {/* Gentle eyebrows */}
            <path d="M36.5 39.2 Q41 37 44.5 38.8" fill="none" stroke={s.stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
            <path d="M55.5 38.8 Q59 37 63.5 39.2" fill="none" stroke={s.stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

            {celebrating ? (
              <>
                <path d="M36.5 47.5 Q41 39.5 45.8 47.5" fill="none" stroke={s.stroke} strokeWidth="3.2" strokeLinecap="round" />
                <path d="M54.2 47.5 Q59 39.5 63.5 47.5" fill="none" stroke={s.stroke} strokeWidth="3.2" strokeLinecap="round" />
              </>
            ) : (
              <>
                {character === 'luna' && (
                  <g stroke={s.stroke} strokeWidth="1.9" strokeLinecap="round">
                    <path d="M36.5 43.2 L34.2 41" />
                    <path d="M63.5 43.2 L65.8 41" />
                  </g>
                )}
                {/* Soulful glossy picture-book eyes with warm lower iris rim */}
                <ellipse cx="40.8" cy="46.2" rx="5.2" ry="5.8" fill={`url(#${gEye})`} />
                <path d="M37 48.2 Q40.8 52 44.6 48.2" fill="none" stroke={s.eyeRim} strokeWidth="1.5" opacity="0.7" />
                <circle cx="38.9" cy="43.6" r="2.15" fill="#ffffff" />
                <circle cx="42.4" cy="48.5" r="1.1" fill="#ffffff" opacity="0.92" />

                <ellipse cx="59.2" cy="46.2" rx="5.2" ry="5.8" fill={`url(#${gEye})`} />
                <path d="M55.4 48.2 Q59.2 52 63 48.2" fill="none" stroke={s.eyeRim} strokeWidth="1.5" opacity="0.7" />
                <circle cx="57.3" cy="43.6" r="2.15" fill="#ffffff" />
                <circle cx="60.8" cy="48.5" r="1.1" fill="#ffffff" opacity="0.92" />
              </>
            )}

            {/* Signature cute oval koala nose vs heart-button nose for other friends */}
            {character === 'koko' ? (
              <>
                <ellipse cx="50" cy="51.6" rx="5.2" ry="4.2" fill={s.nose} />
                <ellipse cx="48.5" cy="49.9" rx="1.7" ry="0.95" fill="#6b7280" opacity="0.72" />
              </>
            ) : (
              <>
                <path d="M46.6 50.8 Q50 48.8 53.4 50.8 Q51.6 54 50 54.2 Q48.4 54 46.6 50.8 Z" fill={s.nose} />
                <ellipse cx="48.9" cy="50.6" rx="1.2" ry="0.65" fill="#ffffff" opacity="0.7" />
              </>
            )}

            {/* Expressive smile (+ tiny cute vampire fangs when wearing vampire look) */}
            {celebrating ? (
              <g>
                <path d="M43.5 55.2 Q50 64 56.5 55.2 Z" fill="#f07178" stroke={s.stroke} strokeWidth="1.9" strokeLinejoin="round" />
                <path d="M46.8 59.8 Q50 57.3 53.2 59.8 Q50 62.2 46.8 59.8 Z" fill="#fda4af" />
                {showFangs && (
                  <>
                    <path d="M45.5 55.5 L46.6 58.6 L48 55.6 Z" fill="#ffffff" />
                    <path d="M52 55.6 L53.4 58.6 L54.5 55.5 Z" fill="#ffffff" />
                  </>
                )}
              </g>
            ) : (
              <g>
                <path d="M44.4 55.2 Q47.2 58.6 50 55.8 Q52.8 58.6 55.6 55.2" fill="none" stroke={s.stroke} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                {showFangs && (
                  <>
                    <path d="M46 56.5 L47 59.2 L48.2 56.5 Z" fill="#ffffff" stroke={s.stroke} strokeWidth="0.7" />
                    <path d="M51.8 56.5 L53 59.2 L54 56.5 Z" fill="#ffffff" stroke={s.stroke} strokeWidth="0.7" />
                  </>
                )}
              </g>
            )}
          </g>
        )}

        {renderHat()}
        {renderAccessory()}
      </g>
    </svg>
  );
};
