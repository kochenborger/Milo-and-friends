import React, { useState } from 'react';
import { StarRunWorldTheme } from './types';

/**
 * Generated storybook 16:9 illustrations for Worlds 1–6 (using exact generated asset URLs).
 * Worlds 7–20 render rich bespoke layered storybook SVG scenes below so every single world
 * and every map (1..6) inside it has cohesive, creative, distinct visual art!
 */
const WORLD_ILLUSTRATION_URL: Partial<Record<StarRunWorldTheme['themeKey'], string>> = {
  forest: '/src/assets/images/starrun_w1_forest_1798565440035.jpg',
  beach: '/src/assets/images/starrun_w2_beach_1798565441078.jpg',
  city: '/src/assets/images/starrun_w3_city_1798565441852.jpg',
  safari: '/src/assets/images/starrun_w4_safari_1798565441847.jpg',
  undersea: '/src/assets/images/starrun_w5_undersea_1798565441012.jpg',
  space: '/src/assets/images/starrun_w6_space_1798565443704.jpg',
};

/**
 * Six distinct camera & lighting moods so maps 1..6 inside each world feel like
 * new illustrated scenes from the same world chapter!
 */
const MAP_VARIANTS: ReadonlyArray<{
  objectPosition: string;
  scale: number;
  flipX: boolean;
  tint: string;
  hueRotate: number;
  brightness: number;
}> = [
  { objectPosition: '50% 50%', scale: 1.0, flipX: false, tint: 'rgba(255,255,255,0.0)', hueRotate: 0, brightness: 1.0 },
  { objectPosition: '18% 35%', scale: 1.18, flipX: true, tint: 'rgba(254,240,138,0.14)', hueRotate: 8, brightness: 1.04 },
  { objectPosition: '82% 60%', scale: 1.16, flipX: false, tint: 'rgba(186,230,253,0.16)', hueRotate: -10, brightness: 1.02 },
  { objectPosition: '35% 75%', scale: 1.22, flipX: true, tint: 'rgba(253,186,116,0.15)', hueRotate: 14, brightness: 0.98 },
  { objectPosition: '70% 25%', scale: 1.2, flipX: false, tint: 'rgba(216,180,254,0.14)', hueRotate: -14, brightness: 0.97 },
  { objectPosition: '50% 20%', scale: 1.14, flipX: true, tint: 'rgba(167,243,208,0.14)', hueRotate: 6, brightness: 1.05 },
];

/** Deterministic seeded scatter positions for per-map prop compositions */
function seededPoints(seed: number, count: number): Array<{ x: number; y: number; s: number; r: number }> {
  let state = (seed * 1664525 + 1013904223) >>> 0;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  return Array.from({ length: count }, () => ({
    x: 40 + rand() * 720,
    y: 40 + rand() * 420,
    s: 0.65 + rand() * 0.75,
    r: (rand() - 0.5) * 32,
  }));
}

/**
 * Rich layered storybook SVG scene for all 20 world themes.
 * `variant` (0..5) rearranges scenery & motifs uniquely for each map within a world.
 */
const WorldSceneSvg: React.FC<{
  world: StarRunWorldTheme;
  variant: number;
  compact?: boolean;
}> = ({ world, variant, compact = false }) => {
  const seed = world.id * 37 + variant * 13 + 7;
  const pts = seededPoints(seed, compact ? 7 : 11);
  const shiftX = (variant % 3) * 36 - 36;
  const flip = variant % 2 === 1;

  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sr-bg-${world.id}-${variant}-${compact ? 'c' : 'f'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={world.bgTop} />
          <stop offset="100%" stopColor={world.bgBot} />
        </linearGradient>
      </defs>

      <rect width="800" height="500" fill={`url(#sr-bg-${world.id}-${variant}-${compact ? 'c' : 'f'})`} />

      <g transform={flip ? 'translate(800 0) scale(-1 1)' : undefined}>
        {/* FOREST */}
        {world.themeKey === 'forest' && (
          <g>
            <circle cx={650 + shiftX} cy="95" r="58" fill="#fef08a" opacity="0.65" />
            <path d="M0 360 Q200 280 420 340 T800 320 V500 H0 Z" fill="#86efac" />
            <path d="M0 410 Q220 350 480 400 T800 380 V500 H0 Z" fill="#4ade80" />
            {[90, 210, 580, 710].map((tx, i) => (
              <g key={tx} transform={`translate(${tx + (variant - 2) * 14} ${260 + (i % 2) * 28})`}>
                <rect x="-12" y="20" width="24" height="140" rx="8" fill="#78350f" opacity="0.45" />
                <circle cx="0" cy="0" r="52" fill={i % 2 === 0 ? '#16a34a' : '#22c55e'} opacity="0.65" />
                <circle cx="-24" cy="14" r="32" fill="#4ade80" opacity="0.55" />
              </g>
            ))}
          </g>
        )}

        {/* BEACH */}
        {world.themeKey === 'beach' && (
          <g>
            <circle cx={150 - shiftX} cy="90" r="56" fill="#fde047" opacity="0.85" />
            <path d="M0 290 Q200 265 400 290 T800 285 V500 H0 Z" fill="#38bdf8" opacity="0.65" />
            <path d="M0 340 Q200 315 400 340 T800 335 V500 H0 Z" fill="#0ea5e9" opacity="0.45" />
            <path d="M0 385 Q240 345 500 390 T800 365 V500 H0 Z" fill="#fde68a" />
            <path d="M120 390 Q95 260 150 180" stroke="#92400e" strokeWidth="18" fill="none" strokeLinecap="round" opacity="0.55" />
            <ellipse cx="145" cy="175" rx="68" ry="18" fill="#16a34a" opacity="0.55" transform="rotate(-18 145 175)" />
            <ellipse cx="155" cy="175" rx="65" ry="16" fill="#22c55e" opacity="0.55" transform="rotate(24 155 175)" />
          </g>
        )}

        {/* CITY */}
        {world.themeKey === 'city' && (
          <g>
            <circle cx={660 + shiftX} cy="92" r="46" fill="#fef9c3" opacity="0.8" />
            {[
              { x: 40, w: 92, h: 240, c: '#94a3b8' },
              { x: 146, w: 110, h: 310, c: '#64748b' },
              { x: 270, w: 86, h: 210, c: '#93c5fd' },
              { x: 372, w: 118, h: 350, c: '#475569' },
              { x: 506, w: 98, h: 260, c: '#cbd5e1' },
              { x: 622, w: 120, h: 295, c: '#64748b' },
            ].map((b, i) => (
              <g key={b.x}>
                <rect x={b.x} y={500 - b.h - (variant % 2) * 20} width={b.w} height={b.h + 30} rx="12" fill={b.c} opacity="0.55" />
                {[0, 1, 2].map((row) => (
                  <rect
                    key={row}
                    x={b.x + 18}
                    y={500 - b.h + 26 + row * 48}
                    width={b.w - 36}
                    height="18"
                    rx="5"
                    fill="#fef08a"
                    opacity={i % 2 === 0 || row === 1 ? 0.65 : 0.3}
                  />
                ))}
              </g>
            ))}
          </g>
        )}

        {/* SAFARI */}
        {world.themeKey === 'safari' && (
          <g>
            <circle cx={400 + shiftX} cy="165" r="88" fill="#fdba74" opacity="0.65" />
            <path d="M0 320 Q220 265 440 315 T800 300 V500 H0 Z" fill="#f59e0b" opacity="0.4" />
            <path d="M0 380 Q280 345 520 385 T800 370 V500 H0 Z" fill="#d97706" opacity="0.45" />
            {[170, 610].map((tx, idx) => (
              <g key={tx} transform={`translate(${tx + (variant - 2) * 18} ${325 - idx * 20})`}>
                <path d="M0 60 Q-6 20 0 -30 M0 -10 L-42 -42 M0 -14 L46 -46" stroke="#78350f" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.6" />
                <ellipse cx="0" cy="-52" rx="88" ry="20" fill="#65a30d" opacity="0.62" />
              </g>
            ))}
          </g>
        )}

        {/* UNDERSEA */}
        {world.themeKey === 'undersea' && (
          <g>
            {[140, 320, 500, 650].map((rx) => (
              <polygon key={rx} points={`${rx - 40},0 ${rx + 50},0 ${rx + 120},500 ${rx - 90},500`} fill="#ffffff" opacity="0.14" />
            ))}
            <path d="M0 405 Q200 375 400 410 T800 390 V500 H0 Z" fill="#fde68a" opacity="0.55" />
            {[110, 260, 540, 690].map((cx, idx) => (
              <path
                key={cx}
                d={`M${cx} 430 Q${cx - 28} 340 ${cx + 12} 270 Q${cx + 38} 210 ${cx - 8} 150`}
                stroke={idx % 2 === 0 ? '#10b981' : '#fb7185'}
                strokeWidth="22"
                fill="none"
                strokeLinecap="round"
                opacity="0.45"
              />
            ))}
          </g>
        )}

        {/* SPACE */}
        {world.themeKey === 'space' && (
          <g>
            <circle cx={210 + shiftX} cy="150" r="130" fill="#6366f1" opacity="0.22" />
            <circle cx={600 - shiftX} cy="320" r="160" fill="#c084fc" opacity="0.18" />
            <g transform={`translate(${560 + shiftX} 185)`}>
              <ellipse cx="0" cy="0" rx="115" ry="26" fill="none" stroke="#fde047" strokeWidth="14" opacity="0.55" transform="rotate(-14)" />
              <circle cx="0" cy="0" r="62" fill="#818cf8" opacity="0.85" />
              <path d="M-56 -12 Q0 -36 58 -8" stroke="#c4b5fd" strokeWidth="12" fill="none" opacity="0.7" />
            </g>
          </g>
        )}

        {/* KITCHEN */}
        {world.themeKey === 'kitchen' && (
          <g>
            {/* Pastel checkered tile wainscoting */}
            {Array.from({ length: 10 }).map((_, c) =>
              Array.from({ length: 6 }).map((__, r) => (
                <rect
                  key={`${c}-${r}`}
                  x={c * 80}
                  y={r * 84}
                  width="80"
                  height="84"
                  fill={(c + r) % 2 === 0 ? '#fed7aa' : '#fff7ed'}
                  opacity="0.55"
                />
              ))
            )}
            {/* Big whimsical cupcakes, chef hats & utensils */}
            {pts.slice(0, 6).map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 1.15}) rotate(${p.r * 0.4})`} opacity="0.72">
                {i % 3 === 0 && (
                  /* Cupcake */
                  <g>
                    <path d="M-24 8 L-16 34 H16 L24 8 Z" fill="#f59e0b" />
                    <path d="M-28 8 Q-28 -18 0 -22 Q28 -18 28 8 Z" fill="#fb7185" />
                    <circle cx="0" cy="-28" r="8" fill="#ef4444" />
                  </g>
                )}
                {i % 3 === 1 && (
                  /* Chef hat */
                  <g>
                    <rect x="-24" y="4" width="48" height="22" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
                    <circle cx="-18" cy="-8" r="16" fill="#ffffff" />
                    <circle cx="0" cy="-18" r="18" fill="#ffffff" />
                    <circle cx="18" cy="-8" r="16" fill="#ffffff" />
                  </g>
                )}
                {i % 3 === 2 && (
                  /* Teacup */
                  <g>
                    <path d="M-24 -8 H24 V12 Q24 28 0 28 Q-24 28 -24 12 Z" fill="#38bdf8" />
                    <path d="M24 -2 Q38 -2 38 8 Q38 18 22 18" fill="none" stroke="#38bdf8" strokeWidth="6" />
                    <ellipse cx="0" cy="30" rx="30" ry="6" fill="#0284c7" opacity="0.5" />
                  </g>
                )}
              </g>
            ))}
          </g>
        )}

        {/* FARM */}
        {world.themeKey === 'farm' && (
          <g>
            <circle cx={650 + shiftX} cy="88" r="52" fill="#fde047" opacity="0.85" />
            <path d="M0 320 Q220 260 440 315 T800 295 V500 H0 Z" fill="#bef264" />
            <path d="M0 385 Q240 345 500 390 T800 365 V500 H0 Z" fill="#86efac" />
            {/* Cozy Red Barn */}
            <g transform={`translate(${180 + shiftX} 260)`}>
              <rect x="-68" y="0" width="136" height="96" rx="6" fill="#ef4444" opacity="0.72" />
              <polygon points="-80,4 0,-56 80,4" fill="#991b1b" opacity="0.78" />
              <rect x="-26" y="34" width="52" height="62" fill="#7f1d1d" opacity="0.7" />
              <path d="M-26 34 L26 96 M26 34 L-26 96" stroke="#fee2e2" strokeWidth="5" opacity="0.8" />
            </g>
            {/* Windmill */}
            <g transform={`translate(${620 - shiftX} 230)`} opacity="0.65">
              <polygon points="-24,130 -8,-10 8,-10 24,130" fill="#d97706" />
              <g transform={`translate(0 0) rotate(${variant * 25})`}>
                <rect x="-7" y="-76" width="14" height="152" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
                <rect x="-76" y="-7" width="152" height="14" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
              </g>
            </g>
          </g>
        )}

        {/* STARS */}
        {world.themeKey === 'stars' && (
          <g>
            <circle cx={190 + shiftX} cy="120" r="95" fill="#fef08a" opacity="0.16" />
            <path d="M185 85 A55 55 0 1 0 230 165 A42 42 0 1 1 185 85 Z" fill="#fef08a" opacity="0.85" />
            {pts.map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s}) rotate(${p.r})`}>
                <path
                  d="M0 -24 L6 -7 L24 -5 L10 6 L14 23 L0 13 L-14 23 L-10 6 L-24 -5 L-6 -7 Z"
                  fill={i % 2 === 0 ? '#fde047' : '#e0e7ff'}
                  opacity="0.72"
                />
              </g>
            ))}
          </g>
        )}

        {/* RAINBOW */}
        {world.themeKey === 'rainbow' && (
          <g>
            {[
              { r: 420, c: '#fb7185' },
              { r: 382, c: '#fb923c' },
              { r: 344, c: '#fde047' },
              { r: 306, c: '#4ade80' },
              { r: 268, c: '#38bdf8' },
              { r: 230, c: '#a855f7' },
            ].map((arc) => (
              <circle
                key={arc.c}
                cx={400 + shiftX}
                cy={490}
                r={arc.r}
                fill="none"
                stroke={arc.c}
                strokeWidth="36"
                opacity="0.52"
              />
            ))}
            {[110, 680].map((cx) => (
              <g key={cx} transform={`translate(${cx} 395)`} fill="#ffffff" opacity="0.85">
                <circle cx="-36" cy="8" r="34" />
                <circle cx="0" cy="-12" r="44" />
                <circle cx="38" cy="10" r="32" />
              </g>
            ))}
          </g>
        )}

        {/* TRAIN */}
        {world.themeKey === 'train' && (
          <g>
            <path d="M0 320 L180 180 L340 310 L520 155 L800 320 V500 H0 Z" fill="#94a3b8" opacity="0.4" />
            {/* Winding rail sleepers */}
            <path d="M-20 400 Q200 340 420 410 T820 375" stroke="#475569" strokeWidth="14" fill="none" opacity="0.45" />
            <path d="M-20 422 Q200 362 420 432 T820 397" stroke="#475569" strokeWidth="14" fill="none" opacity="0.45" />
            {/* Friendly Steam Locomotive */}
            <g transform={`translate(${260 + variant * 48} 325)`} opacity="0.72">
              <circle cx="72" cy="-58" r="18" fill="#ffffff" opacity="0.85" />
              <circle cx="102" cy="-84" r="24" fill="#ffffff" opacity="0.7" />
              <rect x="0" y="-12" width="118" height="58" rx="12" fill="#ef4444" />
              <rect x="12" y="-52" width="44" height="44" rx="8" fill="#3b82f6" />
              <rect x="76" y="-44" width="22" height="36" rx="5" fill="#1e293b" />
              <circle cx="28" cy="48" r="18" fill="#1e293b" />
              <circle cx="88" cy="48" r="18" fill="#1e293b" />
              <circle cx="28" cy="48" r="7" fill="#facc15" />
              <circle cx="88" cy="48" r="7" fill="#facc15" />
            </g>
          </g>
        )}

        {/* CHOCOLATE */}
        {world.themeKey === 'chocolate' && (
          <g>
            {/* Melted chocolate waves */}
            <path d="M0 0 H800 V135 Q700 205 600 135 T400 150 T200 125 T0 155 Z" fill="#78350f" opacity="0.52" />
            <path d="M0 375 Q220 325 460 390 T800 350 V500 H0 Z" fill="#92400e" opacity="0.45" />
            {/* Chocolate bars & colorful sprinkles */}
            {pts.slice(0, 6).map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s}) rotate(${p.r})`} opacity="0.68">
                <rect x="-32" y="-22" width="64" height="44" rx="8" fill="#5c2808" />
                <rect x="-24" y="-14" width="20" height="12" rx="3" fill="#92400e" />
                <rect x="4" y="-14" width="20" height="12" rx="3" fill="#92400e" />
                <rect x="-24" y="4" width="20" height="12" rx="3" fill="#92400e" />
                <rect x="4" y="4" width="20" height="12" rx="3" fill="#92400e" />
              </g>
            ))}
            {pts.slice(6).map((p, i) => (
              <rect
                key={`sp-${i}`}
                x={p.x}
                y={p.y}
                width="18"
                height="7"
                rx="4"
                fill={['#f472b6', '#fde047', '#38bdf8', '#4ade80'][i % 4]}
                transform={`rotate(${p.r * 2} ${p.x} ${p.y})`}
                opacity="0.72"
              />
            ))}
          </g>
        )}

        {/* FLOWERS */}
        {world.themeKey === 'flowers' && (
          <g>
            <path d="M0 350 Q240 285 480 345 T800 320 V500 H0 Z" fill="#86efac" opacity="0.7" />
            {pts.map((p, i) => {
              const petal = ['#f472b6', '#c084fc', '#fb923c', '#38bdf8', '#fb7185'][i % 5];
              return (
                <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 1.1})`} opacity="0.7">
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <ellipse key={deg} cx="0" cy="-22" rx="12" ry="18" fill={petal} transform={`rotate(${deg})`} />
                  ))}
                  <circle cx="0" cy="0" r="12" fill="#facc15" />
                </g>
              );
            })}
          </g>
        )}

        {/* VOLCANO */}
        {world.themeKey === 'volcano' && (
          <g>
            <circle cx={400 + shiftX} cy="200" r="150" fill="#fb923c" opacity="0.32" />
            {/* Smoke puffs */}
            <circle cx={380 + shiftX} cy="95" r="46" fill="#78716c" opacity="0.48" />
            <circle cx={435 + shiftX} cy="72" r="56" fill="#57534e" opacity="0.42" />
            {/* Twin Volcano Peak */}
            <polygon points={`${170 + shiftX},500 ${345 + shiftX},170 ${455 + shiftX},170 ${630 + shiftX},500`} fill="#57534e" opacity="0.82" />
            <path d={`M${345 + shiftX} 170 Q${400 + shiftX} 210 ${455 + shiftX} 170 L${480 + shiftX} 310 Q${420 + shiftX} 260 ${395 + shiftX} 340 L${360 + shiftX} 265 Z`} fill="#fb923c" opacity="0.88" />
            <path d="M0 440 Q220 400 440 445 T800 420 V500 H0 Z" fill="#ea580c" opacity="0.65" />
            {pts.slice(0, 8).map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y * 0.7} r={6 + (i % 3) * 4} fill="#fde047" opacity="0.72" />
            ))}
          </g>
        )}

        {/* ROCKS */}
        {world.themeKey === 'rocks' && (
          <g>
            <path d="M0 360 L160 190 L330 350 L510 150 L700 320 L800 260 V500 H0 Z" fill="#78716c" opacity="0.5" />
            <path d="M0 405 L210 265 L400 385 L600 245 L800 380 V500 H0 Z" fill="#57534e" opacity="0.55" />
            {pts.slice(0, 7).map((p, i) => (
              <polygon
                key={i}
                points="-36,24 -22,-22 18,-30 40,6 24,28"
                fill={i % 2 === 0 ? '#a8a29e' : '#78716c'}
                opacity="0.55"
                transform={`translate(${p.x} ${p.y}) scale(${p.s}) rotate(${p.r})`}
              />
            ))}
          </g>
        )}

        {/* ICE & SNOW */}
        {world.themeKey === 'ice' && (
          <g>
            <path d="M0 355 L170 195 L320 355 L500 165 L680 340 L800 270 V500 H0 Z" fill="#bae6fd" opacity="0.82" />
            <polygon points="120,255 170,195 215,250" fill="#ffffff" opacity="0.85" />
            <polygon points="445,235 500,165 552,232" fill="#ffffff" opacity="0.85" />
            <path d="M0 410 Q240 365 520 410 T800 385 V500 H0 Z" fill="#f0f9ff" />
            {pts.map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 0.9})`} stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.85">
                <path d="M0 -24 V24 M-24 0 H24 M-16 -16 L16 16 M16 -16 L-16 16" />
              </g>
            ))}
          </g>
        )}

        {/* CLOUDS */}
        {world.themeKey === 'clouds' && (
          <g>
            <circle cx={650 + shiftX} cy="95" r="56" fill="#fef08a" opacity="0.72" />
            {pts.slice(0, 7).map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 1.45})`} fill="#ffffff" opacity={0.78 - (i % 3) * 0.12}>
                <circle cx="-38" cy="10" r="28" />
                <circle cx="-6" cy="-12" r="36" />
                <circle cx="30" cy="4" r="30" />
                <rect x="-42" y="6" width="76" height="32" rx="16" />
              </g>
            ))}
          </g>
        )}

        {/* CANDYLAND */}
        {world.themeKey === 'candyland' && (
          <g>
            <path d="M0 370 Q200 320 420 375 T800 345 V500 H0 Z" fill="#f9a8d4" opacity="0.6" />
            {pts.slice(0, 6).map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 1.15}) rotate(${p.r * 0.4})`} opacity="0.72">
                {i % 2 === 0 ? (
                  /* Lollipop */
                  <g>
                    <rect x="-5" y="18" width="10" height="58" rx="5" fill="#ffffff" />
                    <circle cx="0" cy="-6" r="30" fill="#fb7185" />
                    <circle cx="0" cy="-6" r="18" fill="none" stroke="#fef08a" strokeWidth="6" />
                    <circle cx="0" cy="-6" r="7" fill="#ffffff" />
                  </g>
                ) : (
                  /* Candy Cane Donut */
                  <g>
                    <circle cx="0" cy="0" r="28" fill="#f59e0b" />
                    <circle cx="0" cy="-2" r="25" fill="#38bdf8" />
                    <circle cx="0" cy="0" r="10" fill="#ffe4e6" />
                  </g>
                )}
              </g>
            ))}
          </g>
        )}

        {/* CASTLE */}
        {world.themeKey === 'castle' && (
          <g>
            <circle cx={190 + shiftX} cy="105" r="52" fill="#fef08a" opacity="0.7" />
            <g transform={`translate(${400 + shiftX * 0.6} 345)`} opacity="0.72">
              <rect x="-150" y="-40" width="300" height="190" fill="#7c3aed" />
              <rect x="-195" y="-120" width="70" height="270" fill="#6d28d9" />
              <rect x="125" y="-120" width="70" height="270" fill="#6d28d9" />
              <polygon points="-208,-120 -160,-205 -112,-120" fill="#ec4899" />
              <polygon points="112,-120 160,-205 208,-120" fill="#ec4899" />
              <polygon points="-58,-40 0,-185 58,-40" fill="#fbbf24" />
              <path d="M-36 150 V72 Q0 30 36 72 V150 Z" fill="#2e1065" />
            </g>
          </g>
        )}

        {/* TREASURE ISLAND */}
        {world.themeKey === 'treasure' && (
          <g>
            <path d="M0 330 Q200 300 400 330 T800 315 V500 H0 Z" fill="#06b6d4" opacity="0.5" />
            <ellipse cx={400 + shiftX} cy="405" rx="280" ry="90" fill="#fde047" opacity="0.78" />
            {/* Treasure Chest */}
            <g transform={`translate(${420 + shiftX} 335)`} opacity="0.82">
              <rect x="-56" y="-8" width="112" height="58" rx="10" fill="#92400e" />
              <path d="M-58 -8 Q0 -62 58 -8 Z" fill="#b45309" />
              <rect x="-10" y="-18" width="20" height="26" rx="4" fill="#facc15" />
              <circle cx="-28" cy="-16" r="10" fill="#fde047" />
              <circle cx="24" cy="-22" r="12" fill="#fef08a" />
            </g>
            {/* Floating gold coins & gems */}
            {pts.slice(0, 8).map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y * 0.72}
                r={10 + (i % 3) * 4}
                fill={i % 3 === 0 ? '#10b981' : '#fde047'}
                stroke={i % 3 === 0 ? '#065f46' : '#b45309'}
                strokeWidth="3"
                opacity="0.75"
              />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
};

/**
 * Title banner backdrop inside the Worlds Grid screen for EVERY world (1..20).
 * Uses generated storybook artwork for Worlds 1–6 and bespoke SVG scenes for Worlds 7–20.
 */
export const WorldHeaderBackdrop: React.FC<{ world: StarRunWorldTheme }> = ({ world }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const url = WORLD_ILLUSTRATION_URL[world.themeKey];
  const useImg = Boolean(url && !imgFailed);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {useImg ? (
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <WorldSceneSvg world={world} variant={world.id % 6} compact />
      )}
      {/* Measured contrast scrim so world title & icons remain crisp and WCAG-readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(15,23,42,0.72) 0%, rgba(15,23,42,0.42) 55%, rgba(15,23,42,0.68) 100%)',
        }}
      />
    </div>
  );
};

/**
 * Creative per-map backdrop rendered inside the playable maze board (and softly in the arena frame).
 * Every map 1..6 inside every world produces a distinct scenic composition!
 */
export const WorldMapBackdrop: React.FC<{
  world: StarRunWorldTheme;
  mapInWorld: number;
  ambient?: boolean;
}> = React.memo(({ world, mapInWorld, ambient = false }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const variantIdx = Math.max(0, (mapInWorld - 1) % MAP_VARIANTS.length);
  const mood = MAP_VARIANTS[variantIdx];
  const url = WORLD_ILLUSTRATION_URL[world.themeKey];
  const useImg = Boolean(url && !imgFailed);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${ambient ? 'opacity-50' : 'opacity-100'}`}
      aria-hidden="true"
    >
      {useImg ? (
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300"
          style={{
            objectPosition: mood.objectPosition,
            transform: `scale(${mood.scale}) ${mood.flipX ? 'scaleX(-1)' : ''}`,
            filter: `hue-rotate(${mood.hueRotate}deg) brightness(${mood.brightness}) ${ambient ? 'blur(10px)' : 'saturate(1.06)'}`,
          }}
        />
      ) : (
        <div
          className="h-full w-full"
          style={{
            filter: ambient ? 'blur(10px)' : undefined,
          }}
        >
          <WorldSceneSvg world={world} variant={variantIdx} />
        </div>
      )}

      {/* Subtle per-map lighting tint */}
      <div className="absolute inset-0" style={{ backgroundColor: mood.tint }} />

      {/* Gentle per-map decorative floating motif ring unique to mapInWorld 1..6 */}
      {!ambient && (
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-30"
        >
          {seededPoints(world.id * 97 + mapInWorld * 31, 9).map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={8 + (i % 4) * 5}
              fill={i % 2 === 0 ? '#ffffff' : world.accent}
              opacity={0.45}
            />
          ))}
        </svg>
      )}
    </div>
  );
});
