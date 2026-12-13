import React from 'react';
import type { LineCodeJSON } from '../types';

interface LineCodeRendererProps {
  lineCode: LineCodeJSON;
  /** Whether to draw the actual encoded signal waveform (true for decoding tasks or solutions). */
  showSignal: boolean;
  /** Whether to show the bit labels beneath the grid. */
  showBits?: boolean;
}

/**
 * Renders a crisp SVG digital line-code waveform (NRZ-M, Bi-Phase-S, Manchester, RZ, AMI)
 * matching the exercise sheet diagrams from Prof. Wehrle's DatKom course.
 */
export const LineCodeRenderer: React.FC<LineCodeRendererProps> = ({
  lineCode,
  showSignal,
  showBits = true,
}) => {
  const { encoding, bits, initialLevel, levels, bipolar = false } = lineCode;
  const nBits = bits.length;
  const leftPad = 56;
  const initWidth = 28;
  const bitWidth = 52;
  const rightPad = 24;
  const topPad = 24;
  const height = 148;
  const totalWidth = leftPad + initWidth + nBits * bitWidth + rightPad;

  const yHigh = topPad + 16;
  const yMid = topPad + 52;
  const yLow = topPad + 88;
  const yBottom = topPad + 104;

  const levelToY = (lvl: number): number => {
    if (bipolar) {
      if (lvl > 0) return yHigh;
      if (lvl < 0) return yLow;
      return yMid;
    }
    return lvl > 0 ? yHigh : yLow;
  };

  // Build SVG polyline path for the signal (including initial level segment before bit 0)
  const buildPath = (): string => {
    const startX = leftPad;
    const bit0X = leftPad + initWidth;
    let d = `M ${startX} ${levelToY(initialLevel)} L ${bit0X} ${levelToY(initialLevel)}`;
    if (!showSignal) return d;

    let prevY = levelToY(initialLevel);
    const halfW = bitWidth / 2;
    for (let i = 0; i < levels.length; i++) {
      const xStart = bit0X + i * halfW;
      const xEnd = xStart + halfW;
      const y = levelToY(levels[i]);
      if (y !== prevY) {
        d += ` L ${xStart} ${y}`;
      }
      d += ` L ${xEnd} ${y}`;
      prevY = y;
    }
    return d;
  };

  const yAxisTicks = bipolar
    ? [
        { label: '+1', y: yHigh },
        { label: '0', y: yMid },
        { label: '-1', y: yLow },
      ]
    : [
        { label: '1', y: yHigh },
        { label: '0', y: yLow },
      ];

  return (
    <div className="w-full overflow-x-auto flex flex-col items-center">
      <div className="text-xs font-semibold text-theme-muted mb-2">
        Leitungscode: <span className="text-theme-primary">{encoding}</span>
        {!showSignal && ' (Startpegel vor Bit 0 eingezeichnet)'}
      </div>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full max-w-[640px] h-auto"
        role="img"
        aria-label={`Signalverlauf ${encoding}`}
      >
        {/* Horizontal reference lines */}
        {yAxisTicks.map((t) => (
          <g key={t.label}>
            <line
              x1={leftPad}
              y1={t.y}
              x2={totalWidth - rightPad}
              y2={t.y}
              stroke="#cbd5e1"
              strokeWidth={t.label === '0' && bipolar ? 1.2 : 0.8}
              strokeDasharray={t.label === '0' && bipolar ? undefined : '4 4'}
            />
            <text
              x={leftPad - 10}
              y={t.y + 4}
              textAnchor="end"
              fontSize="11"
              fontWeight="600"
              fill="#64748b"
            >
              {t.label}
            </text>
          </g>
        ))}

        {/* Vertical bit boundaries and half-bit guides */}
        {Array.from({ length: nBits + 1 }, (_, i) => {
          const x = leftPad + initWidth + i * bitWidth;
          return (
            <line
              key={`b-${i}`}
              x1={x}
              y1={topPad}
              x2={x}
              y2={yBottom}
              stroke="#94a3b8"
              strokeWidth={i === 0 ? 1.5 : 1}
              strokeDasharray={i === 0 ? undefined : '3 3'}
            />
          );
        })}
        {Array.from({ length: nBits }, (_, i) => {
          const xHalf = leftPad + initWidth + i * bitWidth + bitWidth / 2;
          return (
            <line
              key={`h-${i}`}
              x1={xHalf}
              y1={topPad + 6}
              x2={xHalf}
              y2={yBottom - 6}
              stroke="#e2e8f0"
              strokeWidth={0.8}
              strokeDasharray="2 3"
            />
          );
        })}

        {/* Bit labels below grid */}
        {showBits &&
          bits.split('').map((b, i) => {
            const cx = leftPad + initWidth + i * bitWidth + bitWidth / 2;
            return (
              <text
                key={`bit-${i}`}
                x={cx}
                y={height - 6}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="#334155"
              >
                {b}
              </text>
            );
          })}

        {/* Signal waveform */}
        <path
          d={buildPath()}
          fill="none"
          stroke={showSignal ? '#7c3aed' : '#0ea5e9'}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export default LineCodeRenderer;
