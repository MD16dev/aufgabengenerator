import { describe, it, expect } from 'vitest';
import {
  ALL_LINE_CODES,
  encodeLineCode,
  generateLineCodes,
  type LineCodeEncoding,
} from '../../services/datkom/physicalLayer';

/**
 * Exact bit sequence from Prof. Wehrle's "Leitungscodes — Übersicht zum Nachschlagen"
 * (leitungscodes.pdf, WS 2026/27). Every expected waveform below is verified 1:1
 * against the diagrams on pages 1–3 of that PDF.
 */
const LECTURE_BITS = '10110001101';

describe('DatKom Line Codes (1:1 with leitungscodes.pdf)', () => {
  const cases: {
    encoding: LineCodeEncoding;
    initialLevel: number;
    hasInitialLevel: boolean;
    bipolar: boolean;
    expectedLevels: number[];
  }[] = [
    {
      encoding: 'NRZ-L',
      initialLevel: 0,
      hasInitialLevel: false,
      bipolar: false,
      expectedLevels: [1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1],
    },
    {
      encoding: 'NRZ-M',
      initialLevel: 1,
      hasInitialLevel: true,
      bipolar: false,
      expectedLevels: [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1],
    },
    {
      encoding: 'NRZ-S',
      initialLevel: 0,
      hasInitialLevel: true,
      bipolar: false,
      expectedLevels: [0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    },
    {
      encoding: 'Bi-Phase-L (Manchester)',
      initialLevel: 0,
      hasInitialLevel: false,
      bipolar: false,
      expectedLevels: [1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0],
    },
    {
      encoding: 'Bi-Phase-M',
      initialLevel: 1,
      hasInitialLevel: true,
      bipolar: false,
      expectedLevels: [0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0],
    },
    {
      encoding: 'Bi-Phase-S',
      initialLevel: 0,
      hasInitialLevel: true,
      bipolar: false,
      expectedLevels: [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0],
    },
    {
      encoding: 'DBi-Phase-M (Diff. Manchester)',
      initialLevel: 0,
      hasInitialLevel: true,
      bipolar: false,
      expectedLevels: [0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0],
    },
    {
      encoding: 'DBi-Phase-S',
      initialLevel: 1,
      hasInitialLevel: true,
      bipolar: false,
      expectedLevels: [0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0],
    },
    {
      encoding: 'RZ',
      initialLevel: 0,
      hasInitialLevel: false,
      bipolar: true,
      expectedLevels: [1, 0, -1, 0, 1, 0, 1, 0, -1, 0, -1, 0, -1, 0, 1, 0, 1, 0, -1, 0, 1, 0],
    },
    {
      encoding: 'AMI',
      initialLevel: 0,
      hasInitialLevel: false,
      bipolar: true,
      expectedLevels: [1, 1, 0, 0, -1, -1, 1, 1, 0, 0, 0, 0, 0, 0, -1, -1, 1, 1, 0, 0, -1, -1],
    },
    {
      encoding: 'mod. AMI',
      initialLevel: 0,
      hasInitialLevel: false,
      bipolar: true,
      expectedLevels: [0, 0, 1, 1, 0, 0, 0, 0, -1, -1, 1, 1, -1, -1, 0, 0, 0, 0, 1, 1, 0, 0],
    },
  ];

  it('covers all 11 line codes from leitungscodes.pdf', () => {
    expect(cases.map((c) => c.encoding)).toEqual([...ALL_LINE_CODES]);
  });

  it.each(cases)(
    'encodes $encoding identically to leitungscodes.pdf on 10110001101',
    ({ encoding, initialLevel, hasInitialLevel, bipolar, expectedLevels }) => {
      const res = encodeLineCode(encoding, LECTURE_BITS, initialLevel);
      expect(res.levels).toEqual(expectedLevels);
      expect(res.hasInitialLevel).toBe(hasInitialLevel);
      expect(res.bipolar).toBe(bipolar);
    },
  );

  it('generates valid decode, encode, and identify tasks across all 11 codes (including with Express req.query = {})', () => {
    const seen = new Set<string>();
    const seenModes = new Set<string>();
    for (let i = 0; i < 300; i++) {
      // Simulate Express taskController passing req.query = {}
      const task = generateLineCodes({});
      expect(task.type).toBe('datkom_l1_line_codes');
      expect(task.lineCode).toBeDefined();
      const lc = task.lineCode!;
      seen.add(lc.encoding);
      seenModes.add(lc.mode ?? 'decode');

      if (lc.mode === 'decode') {
        expect(task.answer).toMatch(/^[01]{8}$/);
        expect(lc.levels).toHaveLength(16);
        expect(lc.showInQuestion).toBe(true);
      } else if (lc.mode === 'encode') {
        expect(lc.bits).toMatch(/^[01]{6}$/);
        expect(lc.levels).toHaveLength(12);
        expect(lc.showInQuestion).toBe(false);
        expect(lc.showBitsInQuestion).toBe(true);
        expect(task.answer).toBe(lc.levels.join(','));
      } else if (lc.mode === 'identify') {
        expect(lc.showInQuestion).toBe(true);
        expect(lc.showBitsInQuestion).toBe(true);
        expect(task.answer).toBe(lc.encoding);
        expect(task.choices?.length).toBeGreaterThanOrEqual(3);
        expect(task.choices?.some((c) => c.id === lc.encoding)).toBe(true);
      }

      if (lc.mode !== 'identify') {
        if (lc.encoding === 'AMI' || lc.encoding === 'mod. AMI') {
          expect(task.prompt).toContain('Regel:');
        }
        if (lc.hasInitialLevel) {
          expect(task.prompt).toContain('Startpegel');
        } else {
          expect(task.prompt).not.toContain('Startpegel');
        }
      }
    }
    expect(seen.size).toBe(ALL_LINE_CODES.length);
    expect(seenModes).toEqual(new Set(['decode', 'encode', 'identify']));
  });
});
