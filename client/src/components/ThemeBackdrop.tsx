import React from 'react';
import { ChristmasBackdrop } from './ChristmasBackdrop';

/**
 * Subtle, non-intrusive atmospheric vector accents for each theme.
 * Controlled purely via CSS root theme classes (zero React state / re-renders)
 * and kept strictly at the viewport edges with very low opacity so content
 * cards remain crisp and easy to read.
 */
export const ThemeBackdrop: React.FC = () => {
  return (
    <>
    <ChristmasBackdrop />
    <div
      className="theme-backdrop no-print fixed inset-0 pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* Ocean: calm translucent deep-sea waves along the bottom horizon */}
      <svg
        className="theme-art theme-art-ocean absolute bottom-0 left-0 w-full h-[38vh] min-h-[220px]"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
      >
        <path
          d="M0,210 C240,145 480,275 760,215 C1040,155 1240,245 1440,190 L1440,360 L0,360 Z"
          fill="rgba(56, 189, 248, 0.065)"
        />
        <path
          d="M0,255 C300,200 540,305 840,250 C1120,200 1290,280 1440,240 L1440,360 L0,360 Z"
          fill="rgba(14, 165, 233, 0.08)"
        />
        <path
          d="M0,300 C280,270 600,330 920,290 C1180,258 1340,310 1440,288 L1440,360 L0,360 Z"
          fill="rgba(6, 182, 212, 0.065)"
        />
      </svg>

      {/* Plants: delicate minimalist botanical silhouettes tucked into far corners */}
      <svg
        className="theme-art theme-art-plants absolute -bottom-6 -left-6 w-[320px] h-[320px] text-emerald-900"
        viewBox="0 0 320 320"
        fill="none"
      >
        <path
          d="M28 310 C55 230 110 165 205 110"
          stroke="currentColor"
          strokeOpacity="0.11"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M82 238 C52 205 56 155 104 142 C112 186 105 218 82 238 Z"
          fill="currentColor"
          fillOpacity="0.075"
        />
        <path
          d="M126 184 C118 136 146 96 196 98 C184 144 160 172 126 184 Z"
          fill="currentColor"
          fillOpacity="0.07"
        />
        <path
          d="M112 206 C152 195 196 206 218 242 C172 252 135 236 112 206 Z"
          fill="currentColor"
          fillOpacity="0.065"
        />
        <path
          d="M164 148 C198 144 236 158 256 188 C216 194 184 178 164 148 Z"
          fill="currentColor"
          fillOpacity="0.06"
        />
      </svg>
      <svg
        className="theme-art theme-art-plants absolute -top-8 -right-8 w-[280px] h-[280px] text-emerald-900"
        viewBox="0 0 280 280"
        fill="none"
      >
        <path
          d="M260 16 C215 74 168 124 98 164"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M206 78 C236 98 240 138 202 156 C188 124 190 96 206 78 Z"
          fill="currentColor"
          fillOpacity="0.065"
        />
        <path
          d="M162 118 C156 80 130 56 92 64 C104 98 128 116 162 118 Z"
          fill="currentColor"
          fillOpacity="0.06"
        />
      </svg>

      {/* Coffee: soft warm café aroma rings & steam arcs in far corners */}
      <svg
        className="theme-art theme-art-coffee absolute -bottom-16 -right-16 w-[380px] h-[380px] text-amber-950"
        viewBox="0 0 380 380"
        fill="none"
      >
        <circle cx="240" cy="240" r="115" stroke="currentColor" strokeOpacity="0.075" strokeWidth="2.5" />
        <circle cx="240" cy="240" r="145" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1.5" strokeDasharray="8 10" />
        <circle cx="246" cy="236" r="88" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1.5" />
      </svg>
      <svg
        className="theme-art theme-art-coffee absolute top-20 -left-10 w-[220px] h-[280px] text-amber-950"
        viewBox="0 0 220 280"
        fill="none"
      >
        <path
          d="M70 250 C40 190 105 140 72 80 C55 48 68 25 84 12"
          stroke="currentColor"
          strokeOpacity="0.07"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M118 260 C92 205 152 155 122 96 C106 66 118 42 132 28"
          stroke="currentColor"
          strokeOpacity="0.055"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
    </>
  );
};

export default ThemeBackdrop;
