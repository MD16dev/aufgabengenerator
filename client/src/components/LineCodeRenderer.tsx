import React, { useState } from 'react';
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
 * Uses theme CSS variables so contrast stays crisp across all 5 themes, and
 * supports interactive click-to-draw mode with hover preview & error highlights.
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
  const { encoding, bits, initialLevel, levels, bipolar = false } = lineCode;
  // In 'identify' mode for 2-level codes, always show a neutral initial-level stub
  // so its presence/absence does not spoil whether the code is stateful or stateless.
  const hasInitialLevel =
    lineCode.mode === 'identify' && !bipolar ? true : (lineCode.hasInitialLevel ?? true);

  const [hoverTarget, setHoverTarget] = useState<{ halfIdx: number; lvl: number } | null>(null);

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
        onMouseLeave={() => setHoverTarget(null)}
      >
        {/* Highlight mismatched half-bit columns after solution reveal */}
        {showSignal &&
          userLevels &&
          userLevels.length === levels.length &&
          userLevels.map((lvl, halfIdx) => {
            if (lvl === levels[halfIdx]) return null;
            return (
              <rect
                key={`err-${halfIdx}`}
                x={bit0X + halfIdx * halfW}
                y={topPad}
                width={halfW}
                height={yBottom - topPad}
                fill="rgba(244, 63, 94, 0.16)"
              />
            );
          })}

        {/* Horizontal reference lines */}
        {yAxisTicks.map((t) => (
          <g key={t.label}>
            <line
              x1={leftPad}
              y1={t.y}
              x2={totalWidth - rightPad}
              y2={t.y}
              stroke="var(--text-muted)"
              strokeOpacity={t.label === '0' && bipolar ? 0.55 : 0.35}
              strokeWidth={t.label === '0' && bipolar ? 1.2 : 0.8}
              strokeDasharray={t.label === '0' && bipolar ? undefined : '4 4'}
            />
            <text
              x={leftPad - 10}
              y={t.y + 4}
              textAnchor="end"
              fontSize="11"
              fontWeight="600"
              fill="var(--text-muted)"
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
              stroke="var(--text-muted)"
              strokeOpacity={i === 0 ? 0.65 : 0.4}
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
              stroke="var(--text-muted)"
              strokeOpacity="0.22"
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
                fill="var(--text-primary)"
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
            stroke="var(--brand-accent)"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}

        {/* Official solution waveform (emerald dashed overlay when comparing with user drawing) */}
        {solutionPath && (
          <path
            d={solutionPath}
            fill="none"
            stroke={userPath ? '#10b981' : 'var(--brand-accent)'}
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
            stroke="var(--brand-accent)"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Subtle hover preview segment on the target level line */}
        {interactive && hoverTarget && (
          <line
            x1={bit0X + hoverTarget.halfIdx * halfW + 2}
            y1={levelToY(hoverTarget.lvl)}
            x2={bit0X + (hoverTarget.halfIdx + 1) * halfW - 2}
            y2={levelToY(hoverTarget.lvl)}
            stroke="var(--brand-accent)"
            strokeOpacity="0.55"
            strokeWidth={4}
            strokeLinecap="round"
            pointerEvents="none"
          />
        )}

        {/* Interactive disjoint click zones per half-bit */}
        {interactive &&
          userLevels &&
          Array.from({ length: nBits * 2 }, (_, halfIdx) => {
            const x = bit0X + halfIdx * halfW;
            const zones = bipolar
              ? [
                  { lvl: 1, y: topPad, h: yMid - 16 - topPad },
                  { lvl: 0, y: yMid - 16, h: 32 },
                  { lvl: -1, y: yMid + 16, h: yBottom - (yMid + 16) },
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
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverTarget({ halfIdx, lvl: z.lvl })}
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
          {showSignal && userPath && ' (Grün gestrichelt = Musterlösung, rot markiert = Abweichung)'}
        </p>
      )}
    </div>
  );
};

export default LineCodeRenderer;
