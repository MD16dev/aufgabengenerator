import { describe, it, expect } from 'vitest';
import { computeElo } from '../../services/duel/elo';
import { isDuelAnswerEquivalent, sanitizeTaskForClient } from '../../services/duel/duelManager';
import type { TaskData } from '../../services/math/types';

describe('Duel Elo & Logic', () => {
  it('computes symmetric Elo changes for equal ratings', () => {
    const { winnerElo, loserElo } = computeElo(1000, 1000);
    expect(winnerElo).toBe(1016);
    expect(loserElo).toBe(984);
  });

  it('awards more Elo for an upset win and less for an expected win', () => {
    const upset = computeElo(900, 1200);
    const expected = computeElo(1200, 900);
    expect(upset.winnerElo - 900).toBeGreaterThan(expected.winnerElo - 1200);
    expect(upset.loserElo).toBeLessThan(1200);
    expect(expected.loserElo).toBeLessThan(900);
  });

  it('checks answers forgivingly across commas, fractions, case, and vectors', () => {
    expect(isDuelAnswerEquivalent('0,5', '0.5')).toBe(true);
    expect(isDuelAnswerEquivalent('1/2', '0.5')).toBe(true);
    expect(isDuelAnswerEquivalent('+4', '4')).toBe(true);
    expect(isDuelAnswerEquivalent('X^2 + 1', 'x^2+1')).toBe(true);
    expect(isDuelAnswerEquivalent('(0, 2, -2, 0)', '0,2,-2,0')).toBe(true);
    expect(isDuelAnswerEquivalent('42', '43')).toBe(false);
  });

  it('strips answer and explanation before sending tasks to duel clients', () => {
    const raw: TaskData = {
      type: 'lin_alg_det',
      mathQuery: '\\det \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}',
      answer: '-2',
      explanation: ['1*4 - 2*3 = -2'],
      prompt: 'Berechne die Determinante.',
      inputHint: 'Ganze Zahl',
    };
    const sanitized = sanitizeTaskForClient(raw) as Record<string, unknown>;
    expect(sanitized.mathQuery).toBe(raw.mathQuery);
    expect(sanitized.prompt).toBe(raw.prompt);
    expect(sanitized.answer).toBeUndefined();
    expect(sanitized.explanation).toBeUndefined();
  });
});
