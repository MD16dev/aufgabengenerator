import React, { useEffect, useState } from 'react';
import { useTheme } from '../hooks/useTheme';

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  crystal: boolean;
}

const BASE_SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 44 }, (_, i) => {
  const seed = (i * 73 + 19) % 100;
  const seed2 = (i * 41 + 7) % 100;
  const isCrystal = i % 3 === 0;
  return {
    id: i,
    left: `${(i * 2.3 + (seed % 7) * 0.4) % 99}%`,
    size: isCrystal ? 15 + (seed % 10) : 5 + (seed % 6),
    duration: 11 + (seed2 % 12),
    delay: -((i * 1.21) % 19),
    drift: (seed % 2 === 0 ? 1 : -1) * (18 + (seed2 % 36)),
    opacity: isCrystal ? 0.36 + (seed % 42) / 100 : 0.34 + (seed % 48) / 100,
    crystal: isCrystal,
  };
});

const SKY_STARS = [
  { x: '7%', y: '11%', size: 2.5, dur: 4.2, delay: 0.2 },
  { x: '16%', y: '7%', size: 2, dur: 5.1, delay: 1.4 },
  { x: '27%', y: '15%', size: 2.2, dur: 4.8, delay: 2.1 },
  { x: '41%', y: '9%', size: 2.5, dur: 5.6, delay: 0.6 },
  { x: '58%', y: '13%', size: 2, dur: 4.4, delay: 1.8 },
  { x: '71%', y: '8%', size: 2.6, dur: 5.2, delay: 2.7 },
  { x: '84%', y: '16%', size: 2.2, dur: 4.6, delay: 0.9 },
  { x: '93%', y: '10%', size: 2.5, dur: 5.0, delay: 1.5 },
];

interface PineSpec {
  x: number;
  baseY: number;
  scale: number;
  fill: string;
  snowOpacity: number;
  ornaments?: boolean;
}

const FOREST_PINES: PineSpec[] = [
  // Left winter forest cluster (varied depths & sizes)
  { x: 34, baseY: 365, scale: 1.25, fill: 'rgba(12, 36, 48, 0.78)', snowOpacity: 0.24 },
  { x: 96, baseY: 356, scale: 1.55, fill: 'rgba(14, 42, 54, 0.85)', snowOpacity: 0.3, ornaments: true },
  { x: 162, baseY: 372, scale: 1.1, fill: 'rgba(11, 33, 45, 0.72)', snowOpacity: 0.22 },
  { x: 218, baseY: 360, scale: 1.38, fill: 'rgba(15, 45, 58, 0.8)', snowOpacity: 0.28 },
  { x: 274, baseY: 378, scale: 0.92, fill: 'rgba(12, 37, 49, 0.66)', snowOpacity: 0.2 },
  { x: 332, baseY: 386, scale: 0.78, fill: 'rgba(13, 39, 52, 0.52)', snowOpacity: 0.16 },

  // Distant subtle mid-horizon pines
  { x: 465, baseY: 392, scale: 0.62, fill: 'rgba(14, 40, 54, 0.38)', snowOpacity: 0.12 },
  { x: 510, baseY: 396, scale: 0.5, fill: 'rgba(14, 40, 54, 0.32)', snowOpacity: 0.1 },
  { x: 930, baseY: 394, scale: 0.58, fill: 'rgba(14, 40, 54, 0.36)', snowOpacity: 0.12 },
  { x: 978, baseY: 388, scale: 0.72, fill: 'rgba(14, 40, 54, 0.44)', snowOpacity: 0.15 },

  // Right forest framing the cozy winter cabin
  { x: 1048, baseY: 374, scale: 1.08, fill: 'rgba(13, 39, 52, 0.68)', snowOpacity: 0.22 },
  { x: 1106, baseY: 362, scale: 1.48, fill: 'rgba(15, 44, 57, 0.82)', snowOpacity: 0.28, ornaments: true },
  { x: 1168, baseY: 372, scale: 1.15, fill: 'rgba(12, 36, 48, 0.74)', snowOpacity: 0.24 },
  { x: 1396, baseY: 360, scale: 1.42, fill: 'rgba(13, 40, 53, 0.84)', snowOpacity: 0.28 },
];

function renderPineTree(p: PineSpec, idx: number) {
  const s = p.scale;
  const x = p.x;
  const y = p.baseY;
  return (
    <g key={idx} transform={`translate(${x}, ${y}) scale(${s})`}>
      {/* Trunk */}
      <rect x="-5" y="-12" width="10" height="16" fill="rgba(26, 20, 18, 0.7)" />
      {/* 3 layered fir tiers */}
      <polygon points="-34,-10 0,-64 34,-10" fill={p.fill} />
      <polygon points="-28,-36 0,-86 28,-36" fill={p.fill} />
      <polygon points="-20,-62 0,-106 20,-62" fill={p.fill} />
      {/* Soft snow caps on branch tips */}
      <path
        d="M-19,-64 Q0,-72 19,-64 L0,-106 Z"
        fill={`rgba(224, 242, 254, ${p.snowOpacity * 0.48})`}
      />
      <path
        d="M-26,-38 Q0,-45 26,-38"
        stroke={`rgba(240, 249, 255, ${p.snowOpacity})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-32,-12 Q0,-19 32,-12"
        stroke={`rgba(240, 249, 255, ${p.snowOpacity * 0.85})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Optional subtle holiday lights on featured trees */}
      {p.ornaments && (
        <>
          <circle cx="0" cy="-107" r="3" fill="#fcd34d" opacity="0.82" />
          <circle cx="-9" cy="-70" r="2" fill="#fb7185" opacity="0.72" />
          <circle cx="11" cy="-54" r="2" fill="#fcd34d" opacity="0.75" />
          <circle cx="-14" cy="-32" r="2" fill="#7dd3fc" opacity="0.72" />
          <circle cx="15" cy="-24" r="2" fill="#fb7185" opacity="0.7" />
        </>
      )}
    </g>
  );
}

export const ChristmasBackdrop: React.FC = () => {
  const { isChristmasActive, sleighFlightId } = useTheme();
  const [showSleigh, setShowSleigh] = useState(false);

  useEffect(() => {
    if (sleighFlightId === 0) return;
    setShowSleigh(true);
    const t = window.setTimeout(() => setShowSleigh(false), 9600);
    return () => window.clearTimeout(t);
  }, [sleighFlightId]);

  if (!isChristmasActive) return null;

  return (
    <div
      className="xmas-decorative-layer no-print fixed inset-0 pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* Subtle Polar Aurora ribbon */}
      <svg
        className="xmas-aurora absolute top-0 left-0 w-full h-[36vh] min-h-[220px]"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="xmasAuroraGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0)" />
            <stop offset="28%" stopColor="rgba(74, 222, 128, 0.08)" />
            <stop offset="55%" stopColor="rgba(125, 211, 252, 0.11)" />
            <stop offset="82%" stopColor="rgba(251, 113, 133, 0.07)" />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </linearGradient>
        </defs>
        <path
          d="M0,115 C240,35 480,175 760,92 C1040,22 1240,145 1440,70 L1440,0 L0,0 Z"
          fill="url(#xmasAuroraGrad)"
        />
      </svg>

      {/* Gentle twinkling winter sky stars */}
      {SKY_STARS.map((star, idx) => (
        <span
          key={idx}
          className="xmas-twinkle absolute rounded-full bg-sky-100"
          style={
            {
              left: star.x,
              top: star.y,
              width: `${star.size}px`,
              height: `${star.size}px`,
              boxShadow: '0 0 6px rgba(186, 230, 253, 0.75)',
              '--twinkle-dur': `${star.dur}s`,
              '--twinkle-delay': `${star.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Falling snowflakes (bigger crystals & snow dots, pure CSS transform/opacity) */}
      {BASE_SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="xmas-snowflake absolute top-0 left-0 text-sky-100"
          style={
            {
              left: flake.left,
              '--snow-dur': `${flake.duration}s`,
              '--snow-delay': `${flake.delay}s`,
              '--snow-drift': `${flake.drift}px`,
              '--snow-opacity': flake.opacity,
            } as React.CSSProperties
          }
        >
          {flake.crystal ? (
            <svg
              width={flake.size}
              height={flake.size}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
              <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5" />
            </svg>
          ) : (
            <span
              className="block rounded-full bg-white"
              style={{
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                boxShadow: '0 0 6px rgba(224, 242, 254, 0.7)',
              }}
            />
          )}
        </span>
      ))}

      {/* Ambient Santa Sleigh + Rudolph silhouette gliding across the night sky */}
      {showSleigh && (
        <div
          key={sleighFlightId}
          className="xmas-sleigh-flight fixed top-[11vh] left-0 z-20 pointer-events-none"
        >
          <svg width="210" height="54" viewBox="0 0 210 54" fill="none">
            <circle cx="14" cy="34" r="2.2" fill="#fcd34d" opacity="0.7" />
            <circle cx="28" cy="29" r="1.6" fill="#fef08a" opacity="0.55" />
            <circle cx="42" cy="36" r="2" fill="#fcd34d" opacity="0.85" />
            <circle cx="56" cy="31" r="1.5" fill="#bae6fd" opacity="0.75" />
            <path
              d="M68 42 C82 44 106 44 120 39 C124 37 126 33 123 31"
              stroke="#f8fafc"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M72 37 L112 37 C115 31 114 25 108 24 L95 24 L88 18 L73 18 C70 24 70 32 72 37 Z"
              fill="#be123c"
              stroke="#fda4af"
              strokeWidth="1.2"
            />
            <circle cx="88" cy="14" r="4.2" fill="#fde68a" />
            <path d="M84 12 L90 7 L94 12 Z" fill="#e11d48" />
            <circle cx="90" cy="6.5" r="1.5" fill="#ffffff" />
            <circle cx="78" cy="22" r="5" fill="#15803d" />
            <path d="M112 27 L154 25 M112 29 L186 24" stroke="#fcd34d" strokeWidth="1" opacity="0.75" />
            <g transform="translate(142 18)">
              <ellipse cx="11" cy="11" rx="7" ry="3.8" fill="#cbd5e1" />
              <circle cx="18" cy="7" r="2.8" fill="#cbd5e1" />
              <path d="M17 4 L15 1 M19 4 L21 1" stroke="#e2e8f0" strokeWidth="1.1" strokeLinecap="round" />
              <path d="M7 14 L5 21 M13 14 L15 21" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
            </g>
            <g transform="translate(174 16)">
              <ellipse cx="11" cy="11" rx="7.5" ry="4" fill="#e2e8f0" />
              <circle cx="19" cy="7" r="3" fill="#e2e8f0" />
              <path d="M18 4 L16 0.5 M20 4 L22 0.5" stroke="#f8fafc" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M7 14 L5 21 M13 14 L16 21" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="22.4" cy="7.2" r="2.2" fill="#ef4444" />
              <circle cx="22.4" cy="7.2" r="4.8" fill="#ef4444" opacity="0.32" />
            </g>
          </svg>
        </div>
      )}

      {/* Larger snowy winter landscape: distant hills, lush pine forest & cozy glowing cabin */}
      <svg
        className="absolute bottom-0 left-0 w-full h-[42vh] min-h-[280px] max-h-[440px]"
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <radialGradient id="xmasCabinGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="xmasSnowHillMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(186, 230, 253, 0.11)" />
            <stop offset="100%" stopColor="rgba(125, 211, 252, 0.05)" />
          </linearGradient>
          <linearGradient id="xmasSnowHillFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(224, 242, 254, 0.16)" />
            <stop offset="100%" stopColor="rgba(186, 230, 253, 0.08)" />
          </linearGradient>
        </defs>

        {/* Distant snow hills */}
        <path
          d="M0,315 C240,248 480,335 760,295 C1030,255 1240,305 1440,262 L1440,420 L0,420 Z"
          fill="rgba(148, 197, 235, 0.065)"
        />
        {/* Mid snowy ridge */}
        <path
          d="M0,348 C280,292 560,368 860,332 C1110,302 1280,340 1440,312 L1440,420 L0,420 Z"
          fill="url(#xmasSnowHillMid)"
        />

        {/* Pine forest silhouettes */}
        {FOREST_PINES.map((p, idx) => renderPineTree(p, idx))}

        {/* Larger cozy snow-covered winter cabin on the right */}
        <g transform="translate(1208, 248)">
          {/* Warm candlelight halo around cabin */}
          <ellipse cx="82" cy="86" rx="115" ry="74" fill="url(#xmasCabinGlow)" />

          {/* Gentle curling chimney smoke */}
          <path
            d="M116,12 C112,-4 126,-14 122,-30 C119,-42 130,-52 138,-60"
            stroke="rgba(224, 242, 254, 0.2)"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M119,10 C118,-2 128,-10 127,-24"
            stroke="rgba(240, 249, 255, 0.16)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Stone chimney */}
          <rect x="106" y="14" width="20" height="44" rx="2" fill="#23374c" stroke="rgba(148, 163, 184, 0.25)" strokeWidth="1" />
          <rect x="103" y="11" width="26" height="6" rx="2" fill="rgba(240, 249, 255, 0.55)" />

          {/* Cabin timber body */}
          <rect x="18" y="64" width="128" height="72" rx="3" fill="#172a3e" stroke="rgba(186, 230, 253, 0.16)" strokeWidth="1.2" />
          {/* Horizontal log-cabin texture lines */}
          <g stroke="rgba(9, 20, 34, 0.45)" strokeWidth="1.2">
            <line x1="18" y1="78" x2="146" y2="78" />
            <line x1="18" y1="92" x2="146" y2="92" />
            <line x1="18" y1="106" x2="146" y2="106" />
            <line x1="18" y1="120" x2="146" y2="120" />
          </g>

          {/* Pitched roof */}
          <polygon points="4,68 82,16 160,68" fill="#102033" stroke="rgba(186, 230, 253, 0.2)" strokeWidth="1.2" />
          {/* Thick snow layer draped along roof eaves */}
          <path
            d="M0,70 L82,14 L164,70 C156,76 146,71 138,74 C128,77 120,70 112,72 L82,25 L52,72 C44,70 36,77 26,74 C18,71 8,76 0,70 Z"
            fill="rgba(240, 249, 255, 0.55)"
          />
          {/* Attic round window glowing warmly */}
          <circle cx="82" cy="46" r="8.5" fill="#fbbf24" opacity="0.82" />
          <line x1="82" y1="37.5" x2="82" y2="54.5" stroke="#172a3e" strokeWidth="1.5" />
          <line x1="73.5" y1="46" x2="90.5" y2="46" stroke="#172a3e" strokeWidth="1.5" />

          {/* Left mullioned window */}
          <rect x="31" y="82" width="28" height="26" rx="2.5" fill="#fbbf24" opacity="0.88" />
          <line x1="45" y1="82" x2="45" y2="108" stroke="#172a3e" strokeWidth="1.8" />
          <line x1="31" y1="95" x2="59" y2="95" stroke="#172a3e" strokeWidth="1.8" />
          {/* Snow on windowsill */}
          <rect x="29" y="106.5" width="32" height="3.5" rx="1.5" fill="rgba(240, 249, 255, 0.65)" />

          {/* Right mullioned window */}
          <rect x="105" y="82" width="28" height="26" rx="2.5" fill="#f59e0b" opacity="0.84" />
          <line x1="119" y1="82" x2="119" y2="108" stroke="#172a3e" strokeWidth="1.8" />
          <line x1="105" y1="95" x2="133" y2="95" stroke="#172a3e" strokeWidth="1.8" />
          <rect x="103" y="106.5" width="32" height="3.5" rx="1.5" fill="rgba(240, 249, 255, 0.65)" />

          {/* Arched cozy wooden door + tiny Christmas wreath */}
          <path d="M70,136 L70,98 C70,91 94,91 94,98 L94,136 Z" fill="#2c1d18" stroke="rgba(253, 224, 158, 0.22)" strokeWidth="1" />
          <circle cx="82" cy="107" r="4.5" fill="none" stroke="#22c55e" strokeWidth="2.2" />
          <circle cx="82" cy="103" r="1.4" fill="#ef4444" />
          {/* Tiny warm lantern beside door */}
          <circle cx="64" cy="101" r="2.2" fill="#fef08a" />
          <circle cx="64" cy="101" r="5.5" fill="#fbbf24" opacity="0.3" />
        </g>

        {/* Foreground soft snow drift tucking tree bases & cabin naturally into the floor */}
        <path
          d="M0,378 C290,344 580,398 900,368 C1140,346 1310,384 1440,366 L1440,420 L0,420 Z"
          fill="url(#xmasSnowHillFront)"
        />
      </svg>
    </div>
  );
};

export default ChristmasBackdrop;
