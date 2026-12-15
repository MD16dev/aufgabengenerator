import React from 'react';
import type { LineCodeJSON } from '../types';

interface LineCodeRendererProps {
  lineCode: LineCodeJSON;
  /** Whether to draw the actual solution signal waveform (true for decoding/identify tasks or after reveal). */
  showSignal: boolean;
  /** Whether to show the bit labels beneath the grid. */
  showBits?: boolean;
  /** Enable click-to-draw mode for 'encode' tasks. */
  interactive?: boolean;
  /** User-drawn half-bit levels when interactive is true. */
  userLevels?: number[];
  /** Callback when the user clicks a half-bit level in interactive mode. */
  onChangeLevels?: (next: number[]) => void;
  /** Hide the encoding name in the header (e.g. for 'identify' tasks). */
  hideEncodingTitle?: boolean;
}

/**
 * Renders a crisp SVG digital line-code waveform (NRZ-L/M/S, Bi-Phase-L/M/S,
 * DBi-Phase-M/S, RZ, AMI, mod. AMI) matching Prof. Wehrle's DatKom overview sheet.
 * Also supports interactive click-to-draw mode for encoding exercises.
 */
export const LineCodeRenderer: React.FC<LineCodeRendererProps> = ({
  lineCode,
  showSignal,
  showBits = true,
  interactive = false,
  userLevels,
  onChangeLevels,
  hideEncodingTitle = false,
}) => {
  const { encoding, bits, initialLevel, levels, bipolar = false, hasInitialLevel = true } = lineCode;
  const nBits = bits.length;
  const leftPad = 56;
  const initWidth = hasInitialLevel ? 28 : 0;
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

  const buildWaveformPath = (seq: number[], includeInit: boolean): string => {
    const startX = leftPad;
    const bit0X = leftPad + initWidth;
    let d = '';
    let prevY: number;

    if (includeInit && hasInitialLevel) {
      prevY = levelToY(initialLevel);
      d = `M ${startX} ${prevY} L ${bit0X} ${prevY}`;
      if (seq.length === 0) return d;
    } else {
      if (seq.length === 0) return '';
      prevY = levelToY(seq[0]);
      d = `M ${bit0X} ${prevY}`;
    }

    const halfW = bitWidth / 2;
    for (let i = 0; i < seq.length; i++) {
      const xStart = bit0X + i * halfW;
      const xEnd = xStart + halfW;
      const y = levelToY(seq[i]);
      if (y !== prevY) {
        d += ` L ${xStart} ${y}`;
      }
      d += ` L ${xEnd} ${y}`;
      prevY = y;
    }
    return d;
  };

  const initStubOnlyPath = hasInitialLevel
    ? `M ${leftPad} ${levelToY(initialLevel)} L ${leftPad + initWidth} ${levelToY(initialLevel)}`
    : '';

  const solutionPath = showSignal ? buildWaveformPath(levels, true) : '';
  const userPath =
    userLevels && userLevels.length === levels.length ? buildWaveformPath(userLevels, true) : '';

  const handleSetHalfBit = (halfIdx: number, targetLevel: number) => {
    if (!interactive || !onChangeLevels || !userLevels) return;
    const next = userLevels.slice();
    next[halfIdx] = targetLevel;
    onChangeLevels(next);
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

  const halfW = bitWidth / 2;
  const bit0X = leftPad + initWidth;

  return (
    <div className="w-full overflow-x-auto flex flex-col items-center">
      {!hideEncodingTitle && (
        <div className="text-xs font-semibold text-theme-muted mb-2">
          Leitungscode: <span className="text-theme-primary">{encoding}</span>
          {!showSignal && hasInitialLevel && ' (Startpegel vor Bit 1 eingezeichnet)'}
        </div>
      )}
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full max-w-[640px] h-auto select-none"
        role="img"
        aria-label={hideEncodingTitle ? 'Signalverlauf' : `Signalverlauf ${encoding}`}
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
          const x = bit0X + i * bitWidth;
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
          const xHalf = bit0X + i * bitWidth + halfW;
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
            const cx = bit0X + i * bitWidth + halfW;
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

        {/* Initial level stub if neither userPath nor solutionPath is drawn yet */}
        {!userPath && !solutionPath && initStubOnlyPath && (
          <path
            d={initStubOnlyPath}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}

        {/* Official solution waveform (emerald dashed overlay when comparing with user drawing) */}
        {solutionPath && (
          <path
            d={solutionPath}
            fill="none"
            stroke={userPath ? '#10b981' : '#7c3aed'}
            strokeWidth={userPath ? 2.6 : 3}
            strokeDasharray={userPath ? '6 4' : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* User-drawn waveform */}
        {userPath && (
          <path
            d={userPath}
            fill="none"
            stroke="#7c3aed"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Interactive click zones per half-bit */}
        {interactive &&
          userLevels &&
          Array.from({ length: nBits * 2 }, (_, halfIdx) => {
            const x = bit0X + halfIdx * halfW;
            const zones = bipolar
              ? [
                  { lvl: 1, y: topPad, h: (yMid - topPad) - 10 },
                  { lvl: 0, y: yMid - 14, h: 28 },
                  { lvl: -1, y: yMid + 14, h: yBottom - (yMid + 14) },
                ]
              : [
                  { lvl: 1, y: topPad, h: yMid - topPad },
                  { lvl: 0, y: yMid, h: yBottom - yMid },
                ];
            return (
              <g key={`hit-${halfIdx}`}>
                {zones.map((z) => (
                  <rect
                    key={z.lvl}
                    x={x}
                    y={z.y}
                    width={halfW}
                    height={z.h}
                    fill="transparent"
                    className="cursor-pointer hover:fill-violet-500/10 transition-colors"
                    onClick={() => handleSetHalfBit(halfIdx, z.lvl)}
                  />
                ))}
              </g>
            );
          })}
      </svg>

      {interactive && (
        <p className="text-[11px] text-theme-muted mt-1.5">
          Klicke in jedem Halbbit auf die gewünschte Pegellinie ({bipolar ? '+1, 0 oder −1' : '1 oder 0'}).
          {showSignal && userPath && ' (Grün gestrichelt = Musterlösung)'}
        </p>
      )}
    </div>
  );
};

export default LineCodeRenderer;
