import React from 'react';
import type { QamConstellationJSON } from '../types';

interface QamConstellationRendererProps {
  constellation: QamConstellationJSON;
}

/**
 * Renders an 8-QAM constellation circle diagram matching Prof. Wehrle's DatKom
 * exercise sheets (Zusatzaufgaben.pdf, Aufgabe 2.3): inner & outer dashed amplitude
 * circles, I/Q axes, and clearly labeled bit-triplet points using theme CSS variables
 * so contrast stays sharp across Dark, Light, Plants, Coffee, and Ocean themes.
 */
export const QamConstellationRenderer: React.FC<QamConstellationRendererProps> = ({
  constellation,
}) => {
  const cx = 160;
  const cy = 140;
  const rInner = 46;
  const rOuter = 92;

  const { points, innerAmp, outerAmp } = constellation;

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="0 0 320 280"
        className="w-full max-w-[300px] h-auto"
        role="img"
        aria-label="8-QAM Konstellationsdiagramm"
      >
        {/* Amplitude reference circles */}
        <circle
          cx={cx}
          cy={cy}
          r={rInner}
          fill="none"
          stroke="var(--text-muted)"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle
          cx={cx}
          cy={cy}
          r={rOuter}
          fill="none"
          stroke="var(--text-muted)"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* I and Q axes */}
        <line
          x1={cx - rOuter - 28}
          y1={cy}
          x2={cx + rOuter + 28}
          y2={cy}
          stroke="var(--text-secondary)"
          strokeWidth="1.6"
        />
        <line
          x1={cx}
          y1={cy + rOuter + 24}
          x2={cx}
          y2={cy - rOuter - 24}
          stroke="var(--text-secondary)"
          strokeWidth="1.6"
        />

        {/* Axis labels */}
        <text
          x={cx + rOuter + 36}
          y={cy + 4}
          fontSize="13"
          fontWeight="700"
          fill="var(--text-primary)"
        >
          I
        </text>
        <text
          x={cx + 9}
          y={cy - rOuter - 16}
          fontSize="13"
          fontWeight="700"
          fill="var(--text-primary)"
        >
          Q
        </text>

        {/* Constellation points */}
        {points.map((pt) => {
          const rad = (pt.phaseDeg * Math.PI) / 180;
          const r = pt.amp <= innerAmp ? rInner : rOuter;
          const px = cx + r * Math.cos(rad);
          const py = cy - r * Math.sin(rad);

          let lx = px;
          let ly = py - 11;
          let anchor: 'start' | 'middle' | 'end' = 'middle';
          if (pt.phaseDeg === 90 || pt.phaseDeg === 270) {
            lx = px + 10;
            ly = py + 4;
            anchor = 'start';
          }

          return (
            <g key={pt.bits}>
              <circle
                cx={px}
                cy={py}
                r="4.8"
                fill="var(--brand-accent)"
                stroke="var(--card-bg)"
                strokeWidth="1.8"
              />
              <text
                x={lx}
                y={ly}
                textAnchor={anchor}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="monospace"
                fill="var(--text-primary)"
                stroke="var(--card-bg)"
                strokeWidth="4"
                strokeLinejoin="round"
                style={{ paintOrder: 'stroke' }}
              >
                {pt.bits}
              </text>
            </g>
          );
        })}

        {/* Subtle legend for amplitudes */}
        <text
          x={cx}
          y={270}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--text-muted)"
        >
          Innenkreis: A = {String(innerAmp).replace('.', ',')} · Außenkreis: A = {String(outerAmp).replace('.', ',')}
        </text>
      </svg>
    </div>
  );
};

export default QamConstellationRenderer;
