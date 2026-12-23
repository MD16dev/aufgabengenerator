import React from 'react';
import { Sparkles, Snowflake } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface NeedleSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  width: number;
}

// Compute lush pine-bough garland swags across center 1440px span (x: 200..1240)
const SWAG_CENTERS = [330, 590, 850, 1110];
const GARLAND_START = 200;
const GARLAND_END = 1240;

function swagY(x: number): number {
  const segW = (GARLAND_END - GARLAND_START) / 4;
  const local = ((x - GARLAND_START) % segW) / segW;
  return 6 + Math.sin(local * Math.PI) * 16;
}

const NEEDLE_COLORS = ['#0f3d28', '#14532d', '#166534', '#1d7541', '#228b4e'];

const PINE_NEEDLES: NeedleSpec[] = (() => {
  const items: NeedleSpec[] = [];
  for (let i = 0; i < 190; i++) {
    const t = i / 189;
    const x = GARLAND_START + t * (GARLAND_END - GARLAND_START);
    const y = swagY(x);
    const seed = (i * 37 + 13) % 100;
    const side = i % 2 === 0 ? 1 : -1;
    // Slight taper near garland ends
    const edgeFade = Math.min(1, Math.min(t * 7, (1 - t) * 7));
    const len = (11 + (seed % 11)) * (0.55 + 0.45 * edgeFade);
    const angle = (side > 0 ? 0.35 : -0.35) + ((seed % 30) - 15) * 0.032 + (side > 0 ? 0.85 : 2.25);
    const dx = Math.cos(angle) * len;
    const dy = Math.abs(Math.sin(angle)) * len * (side > 0 ? 0.95 : 0.45);
    items.push({
      x1: Number(x.toFixed(1)),
      y1: Number((y + ((seed % 5) - 2)).toFixed(1)),
      x2: Number((x + dx).toFixed(1)),
      y2: Number((y + dy).toFixed(1)),
      stroke: NEEDLE_COLORS[seed % NEEDLE_COLORS.length],
      width: i % 4 === 0 ? 2.1 : 1.5,
    });
  }
  return items;
})();

const GARLAND_LIGHTS = Array.from({ length: 22 }, (_, i) => {
  const t = (i + 0.5) / 22;
  const x = GARLAND_START + 18 + t * (GARLAND_END - GARLAND_START - 36);
  const y = swagY(x) + 4 + (i % 3) * 3.5;
  return {
    x: Number(x.toFixed(1)),
    y: Number(y.toFixed(1)),
    color: i % 5 === 0 ? '#fde68a' : '#fef3c7',
    dur: 3.6 + (i % 4) * 0.8,
    delay: (i % 6) * 0.55,
  };
});

const GARLAND_BAUBLES = [
  { x: 268, y: 27, r: 5.5, fill: '#be123c', hi: '#fda4af' },
  { x: 382, y: 31, r: 6.2, fill: '#d97706', hi: '#fef08a' },
  { x: 528, y: 29, r: 5.8, fill: '#d97706', hi: '#fef08a' },
  { x: 644, y: 32, r: 6.4, fill: '#be123c', hi: '#fda4af' },
  { x: 794, y: 32, r: 6.2, fill: '#be123c', hi: '#fda4af' },
  { x: 912, y: 29, r: 5.8, fill: '#d97706', hi: '#fef08a' },
  { x: 1058, y: 31, r: 6.2, fill: '#d97706', hi: '#fef08a' },
  { x: 1172, y: 27, r: 5.5, fill: '#be123c', hi: '#fda4af' },
];

const GARLAND_BOWS = [460, 720, 980];

const SIDE_LIGHT_BULBS = [
  // Left draped string
  { x: 28, y: 20 }, { x: 62, y: 34 }, { x: 100, y: 40 }, { x: 138, y: 35 }, { x: 174, y: 22 },
  // Right draped string
  { x: 1266, y: 22 }, { x: 1302, y: 35 }, { x: 1340, y: 40 }, { x: 1378, y: 34 }, { x: 1412, y: 20 },
];

/**
 * Lush pine-bough garland with warm fairy lights, crimson/gold baubles, bows & outer starlights,
 * draped right beneath the sticky NavHeader without pushing page layout down.
 */
export const ChristmasFairyLights: React.FC = () => {
  const { isChristmasActive, lightsEnabled } = useTheme();
  if (!isChristmasActive || !lightsEnabled) return null;

  return (
    <div
      className="xmas-fairy-lights no-print relative z-20 w-full overflow-hidden pointer-events-none select-none -mb-3 sm:-mb-4"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 62"
        className="w-full h-10 sm:h-14 overflow-visible"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <radialGradient id="xmasWarmGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Left & Right draped golden fairy-light strings */}
        <path
          d="M-10,4 Q100,52 212,10"
          fill="none"
          stroke="rgba(253, 224, 158, 0.42)"
          strokeWidth="1.4"
        />
        <path
          d="M1228,10 Q1340,52 1450,4"
          fill="none"
          stroke="rgba(253, 224, 158, 0.42)"
          strokeWidth="1.4"
        />

        {/* Tiny hanging golden stars on outer strings */}
        {[
          { x: 204, y: 12, drop: 26 },
          { x: 1236, y: 12, drop: 26 },
        ].map((st, idx) => (
          <g key={idx}>
            <line
              x1={st.x}
              y1={st.y}
              x2={st.x}
              y2={st.y + st.drop}
              stroke="rgba(253, 224, 158, 0.5)"
              strokeWidth="1"
            />
            <polygon
              points={`${st.x},${st.y + st.drop - 5} ${st.x + 1.8},${st.y + st.drop - 1.2} ${st.x + 6},${st.y + st.drop - 0.8} ${st.x + 2.8},${st.y + st.drop + 1.8} ${st.x + 3.8},${st.y + st.drop + 5.8} ${st.x},${st.y + st.drop + 3.5} ${st.x - 3.8},${st.y + st.drop + 5.8} ${st.x - 2.8},${st.y + st.drop + 1.8} ${st.x - 6},${st.y + st.drop - 0.8} ${st.x - 1.8},${st.y + st.drop - 1.2}`}
              fill="#fcd34d"
            />
          </g>
        ))}

        {/* Warm glowing bulbs on outer strings */}
        {SIDE_LIGHT_BULBS.map((b, idx) => (
          <g key={idx}>
            <circle
              cx={b.x}
              cy={b.y + 3}
              r="9.5"
              fill="url(#xmasWarmGlow)"
              className="xmas-twinkle"
              style={
                {
                  '--twinkle-dur': `${3.8 + (idx % 4) * 0.7}s`,
                  '--twinkle-delay': `${(idx % 5) * 0.6}s`,
                } as React.CSSProperties
              }
            />
            <circle cx={b.x} cy={b.y + 3} r="2.7" fill="#fffbeb" />
          </g>
        ))}

        {/* Dark evergreen core rope under the pine needles */}
        <path
          d={`M${GARLAND_START},6 Q${SWAG_CENTERS[0]},34 460,8 Q${SWAG_CENTERS[1]},34 720,8 Q${SWAG_CENTERS[2]},34 980,8 Q${SWAG_CENTERS[3]},34 ${GARLAND_END},6`}
          fill="none"
          stroke="#0a2e1d"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Layered pine needles */}
        <g strokeLinecap="round">
          {PINE_NEEDLES.map((n, i) => (
            <line
              key={i}
              x1={n.x1}
              y1={n.y1}
              x2={n.x2}
              y2={n.y2}
              stroke={n.stroke}
              strokeWidth={n.width}
            />
          ))}
        </g>

        {/* Warm micro fairy lights nestled inside the pine boughs */}
        {GARLAND_LIGHTS.map((l, idx) => (
          <g key={idx}>
            <circle
              cx={l.x}
              cy={l.y}
              r="7.5"
              fill="url(#xmasWarmGlow)"
              className="xmas-twinkle"
              style={
                {
                  '--twinkle-dur': `${l.dur}s`,
                  '--twinkle-delay': `${l.delay}s`,
                } as React.CSSProperties
              }
            />
            <circle cx={l.x} cy={l.y} r="2.1" fill={l.color} />
          </g>
        ))}

        {/* Hanging crimson & gold baubles */}
        {GARLAND_BAUBLES.map((b, idx) => (
          <g key={idx}>
            <line x1={b.x} y1={b.y - b.r - 5} x2={b.x} y2={b.y - b.r} stroke="#fcd34d" strokeWidth="1" opacity="0.7" />
            <rect x={b.x - 2} y={b.y - b.r - 1.5} width="4" height="2.4" rx="0.6" fill="#f59e0b" />
            <circle cx={b.x} cy={b.y} r={b.r} fill={b.fill} />
            <circle cx={b.x - b.r * 0.32} cy={b.y - b.r * 0.32} r={b.r * 0.28} fill={b.hi} opacity="0.55" />
          </g>
        ))}

        {/* Crimson ribbon bows at swag joints */}
        {GARLAND_BOWS.map((bx) => (
          <g key={bx} transform={`translate(${bx}, 11)`}>
            <path d="M-2,2 L-9,14 L-4,12 L0,5 Z" fill="#9f1239" />
            <path d="M2,2 L9,14 L4,12 L0,5 Z" fill="#9f1239" />
            <path d="M0,1 C-6,-6 -13,-4 -12,2 C-11,6 -5,5 0,2 Z" fill="#e11d48" />
            <path d="M0,1 C6,-6 13,-4 12,2 C11,6 5,5 0,2 Z" fill="#e11d48" />
            <circle cx="0" cy="1.5" r="2.8" fill="#be123c" stroke="#fda4af" strokeWidth="0.6" />
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Tiny Santa hat perched cheerfully on the brand logo icon in NavHeader.
 */
export const ChristmasSantaHat: React.FC = () => {
  const { isChristmasActive } = useTheme();
  if (!isChristmasActive) return null;

  return (
    <span
      className="no-print absolute -top-2.5 left-5 z-10 pointer-events-none select-none"
      aria-hidden="true"
    >
      <svg width="24" height="20" viewBox="0 0 28 24" fill="none">
        <path
          d="M5 17 C6 8 15 3 23 8 C20 11 19 14 20 17 Z"
          fill="#e11d48"
          stroke="#9f1239"
          strokeWidth="1"
        />
        <rect x="3.5" y="15.5" width="18" height="4.5" rx="2.2" fill="#f8fafc" />
        <circle cx="24" cy="9" r="3" fill="#f8fafc" />
      </svg>
    </span>
  );
};

/**
 * Pine & holly sprig corner ornaments for the Home hero card (top-left & bottom-right).
 */
export const ChristmasHeroHolly: React.FC = () => {
  const { isChristmasActive } = useTheme();
  if (!isChristmasActive) return null;

  return (
    <>
      {/* Top-left corner pine & holly cluster */}
      <svg
        className="no-print absolute -top-2.5 -left-2.5 w-20 h-16 pointer-events-none select-none z-10"
        viewBox="0 0 84 68"
        fill="none"
        aria-hidden="true"
      >
        {/* Pine needles fanning softly behind holly */}
        <g stroke="#166534" strokeWidth="2.2" strokeLinecap="round">
          <line x1="16" y1="18" x2="48" y2="8" />
          <line x1="18" y1="20" x2="52" y2="18" />
          <line x1="16" y1="22" x2="10" y2="54" />
          <line x1="19" y1="24" x2="22" y2="50" />
        </g>
        <g stroke="#228b4e" strokeWidth="1.5" strokeLinecap="round">
          <line x1="20" y1="16" x2="42" y2="6" />
          <line x1="16" y1="24" x2="14" y2="44" />
        </g>
        {/* Holly leaves */}
        <path
          d="M22 18 C31 9 43 10 52 16 C46 21 45 27 48 32 C37 31 28 27 22 18 Z"
          fill="#15803d"
          stroke="#4ade80"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <path
          d="M20 20 C11 28 11 40 16 50 C21 44 26 43 32 46 C31 35 28 26 20 20 Z"
          fill="#166534"
          stroke="#4ade80"
          strokeOpacity="0.4"
          strokeWidth="0.9"
        />
        {/* Crimson holly berries */}
        <circle cx="22" cy="19" r="3.6" fill="#e11d48" />
        <circle cx="27" cy="23" r="3.1" fill="#be123c" />
        <circle cx="18.5" cy="24.5" r="3" fill="#f43f5e" />
        <circle cx="21" cy="17.8" r="1" fill="#ffe4e6" opacity="0.8" />
      </svg>

      {/* Smaller bottom-right pine & berry accent */}
      <svg
        className="no-print absolute -bottom-1.5 -right-1.5 w-14 h-12 pointer-events-none select-none z-10 opacity-90"
        viewBox="0 0 60 52"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#166534" strokeWidth="1.8" strokeLinecap="round">
          <line x1="42" y1="34" x2="16" y2="42" />
          <line x1="44" y1="32" x2="48" y2="10" />
        </g>
        <path
          d="M42 34 C34 26 24 27 16 33 C22 37 23 41 21 45 C30 44 37 41 42 34 Z"
          fill="#15803d"
          stroke="#4ade80"
          strokeOpacity="0.4"
          strokeWidth="0.8"
        />
        <circle cx="42" cy="34" r="3" fill="#e11d48" />
        <circle cx="38" cy="37" r="2.6" fill="#be123c" />
        <circle cx="44" cy="38.5" r="2.5" fill="#f43f5e" />
      </svg>
    </>
  );
};

/**
 * Clean seasonal greeting pill on HomePage.
 */
export const ChristmasHeroBadge: React.FC = () => {
  const { isChristmasActive, holidayInfo } = useTheme();
  if (!isChristmasActive) return null;

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-semibold mb-2">
      <Sparkles className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
      <span>{holidayInfo.badgeLabel}</span>
      <span className="text-rose-300/70" aria-hidden="true">·</span>
      <Snowflake className="w-3 h-3 text-sky-300" aria-hidden="true" />
    </span>
  );
};

/**
 * Clean seasonal holiday wish line in Footer.
 */
export const ChristmasFooterWish: React.FC = () => {
  const { isChristmasActive, holidayInfo } = useTheme();
  if (!isChristmasActive || !holidayInfo.footerWish) return null;

  return (
    <span className="text-[11px] text-sky-200/80 font-medium">
      ❄️ {holidayInfo.footerWish}
    </span>
  );
};

/**
 * Delicate golden starlight glints tucked cleanly in the bottom corners of the Pomodoro card.
 */
export const ChristmasCardSparkles: React.FC = () => {
  const { isChristmasActive } = useTheme();
  if (!isChristmasActive) return null;

  return (
    <svg
      className="no-print absolute top-14 right-5 w-10 h-10 pointer-events-none select-none opacity-75"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path d="M24 6 L25.6 11.4 L31 13 L25.6 14.6 L24 20 L22.4 14.6 L17 13 L22.4 11.4 Z" fill="#fcd34d" />
      <path d="M12 22 L13 25 L16 26 L13 27 L12 30 L11 27 L8 26 L11 25 Z" fill="#fde68a" opacity="0.8" />
    </svg>
  );
};
