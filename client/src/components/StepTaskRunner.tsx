import React, { useState, useEffect, useRef } from 'react';
import { MathRenderer, LatexTextRenderer } from './MathRenderer';
import { TreeRenderer } from './TreeRenderer';
import { GraphRenderer } from './GraphRenderer';
import { HelpCircle, RefreshCw, ArrowLeft, ArrowRight, CheckCircle2, XCircle, Eye, Check } from 'lucide-react';
import { API_BASE } from '../config';
import type { TaskData } from '../types';

function isInfinityAlias(raw: string): boolean {
  const s = raw.trim().toLowerCase();
  return s === '∞' || s === 'inf' || s === 'infinity' || s === 'unendlich';
}

function parseSimpleNumber(raw: string): number | null {
  const s = raw.replace(/\s+/g, '').replace(',', '.');
  const frac = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) return num / den;
    return null;
  }
  if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) {
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function normalizePair(raw: string): string {
  const stripped = raw.trim().replace(/^\((.*)\)$/, '$1').trim();
  const parts = stripped
    .split(/[\s,;]+/)
    .map((p) => p.trim().toLowerCase().replace(/[–—]/g, '-'))
    .filter(Boolean);
  return parts.join(',');
}

function isTableCellMatch(rawInput: string, expected: string): boolean {
  const input = rawInput.trim();
  if (expected === '*') return input.length > 0;
  if (input.length === 0) return false;

  if (expected === '∞') {
    return isInfinityAlias(input);
  }
  if (expected === '·' || expected === '–') {
    const lower = input.toLowerCase();
    return ['·', '.', '-', '–', '—', 'x', '/', '0', '(a,0)', 'a,0'].includes(lower.replace(/\s+/g, ''));
  }
  if (expected.includes(',')) {
    return normalizePair(input) === normalizePair(expected);
  }
  return input.replace(/\s+/g, '').toLowerCase() === expected.replace(/\s+/g, '').toLowerCase();
}

function isStepAnswerMatch(rawInput: string, expected: string): boolean {
  const input = rawInput.trim();
  const exp = expected.trim();
  if (!input) return false;

  if (exp === '∞' || exp === 'Infinity') {
    return isInfinityAlias(input);
  }

  const numIn = parseSimpleNumber(input);
  const numExp = parseSimpleNumber(exp);
  if (numIn !== null && numExp !== null) {
    return Math.abs(numIn - numExp) < 1e-6;
  }

  const normIn = input.replace(/\s+/g, ' ').toLowerCase();
  const normExp = exp.replace(/\s+/g, ' ').toLowerCase();
  if (normIn === normExp) return true;
  if (normIn.replace(/\s+/g, '') === normExp.replace(/\s+/g, '')) return true;

  // Accept optional "ICMP " prefix (e.g. "ICMP Time Exceeded" vs "Time Exceeded")
  if (normIn.replace(/^icmp\s+/, '') === normExp) return true;

  // Path notation like "A-B-C-D" vs "A -> B -> C -> D" or "A, B, C, D"
  if (/^[a-z0-9]+(-[a-z0-9]+)+$/i.test(exp)) {
    const tokensIn = normIn.split(/[\s,;\-→>]+/).filter(Boolean).join('-');
    if (tokensIn === normExp) return true;
  }

  // Undirected edge notation like "ab(2)" vs "ba(2)" or "a-b(2)"
  const edgeExp = exp.match(/^([a-z0-9])([a-z0-9])\((\d+)\)$/i);
  if (edgeExp) {
    const edgeIn = input.replace(/[\s\-(),]+/g, ' ').trim().toLowerCase().split(' ');
    const compactIn = input.replace(/\s+/g, '').toLowerCase();
    const u = edgeExp[1].toLowerCase();
    const v = edgeExp[2].toLowerCase();
    const w = edgeExp[3];
    if (
      compactIn === `${v}${u}(${w})` ||
      compactIn === `${u}-${v}(${w})` ||
      compactIn === `${v}-${u}(${w})` ||
      (edgeIn.length === 3 && ((edgeIn[0] === u && edgeIn[1] === v) || (edgeIn[0] === v && edgeIn[1] === u)) && edgeIn[2] === w)
    ) {
      return true;
    }
  }

  return false;
}

interface StepTaskRunnerProps {
  task: TaskData;
  user: { id: string; username: string } | null;
  onSolved: () => void;
  onBackToSelector: () => void;
  onSkip: () => void;
  /** When true (e.g. during an exam), solution reveal and skipping are disabled. */
  examMode?: boolean;
  /** When true, the runner renders a read-only model-solution view: it shows
   *  the user's submitted answer followed by the model solution, with no
   *  reveal/check/skip buttons — only a single expand/collapse control. */
  solutionMode?: boolean;
  /** The answer the user submitted (shown above the model solution). */
  userAnswer?: string;
}

/**
 * Renders a DSAL task in the style of the RWTH reference generator: the task
 * (start tree / graph / array) is shown, and the user can reveal the full
 * solution. The solution is displayed step by step, i.e. with every
 * intermediate state (result tree per operation, array after each swap,
 * visitation order, MST edges, …) — exactly like the official "Lösung" PDF.
 * No answer input is required; revealing the solution counts as engagement.
 */
export const StepTaskRunner: React.FC<StepTaskRunnerProps> = ({
  task,
  user,
  onSolved,
  onBackToSelector,
  onSkip,
  examMode = false,
  solutionMode = false,
  userAnswer: userAnswerProp,
}) => {
  const [revealed, setRevealed] = useState(false);
  const [solutionExpanded, setSolutionExpanded] = useState<boolean>(!solutionMode);
  const [solved, setSolved] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [tableValues, setTableValues] = useState<Record<string, string>>({});
  const [tableChecked, setTableChecked] = useState(false);
  const [focusedCell, setFocusedCell] = useState<string | null>(null);
  const tableInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [stepInputs, setStepInputs] = useState<Record<number, string>>({});
  const [stepResults, setStepResults] = useState<Record<number, boolean | null>>({});
  const [autoSolved, setAutoSolved] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<string | null>(null);
  const steps = task.steps ?? [];

  const hasCheckableTable = Boolean(!examMode && !solutionMode && task.examTable?.expectedRows);
  const hasInteractiveTextSteps = Boolean(
    !examMode &&
      !solutionMode &&
      steps.length > 0 &&
      steps.every((s) => s.kind === 'text' && Boolean(s.answer && s.answer.trim().length > 0)),
  );

  const tableSupportsInfinity = Boolean(
    task.examTable &&
      (task.type.includes('dijkstra') ||
        task.examTable.rows.some((r) => r.some((c) => c.includes('∞')))),
  );

  useEffect(() => {
    setTableValues({});
    setTableChecked(false);
    setFocusedCell(null);
    setStepInputs({});
    setStepResults({});
    setAutoSolved(false);
    setSubmitFeedback(null);
    setRevealed(false);
    setSolved(false);
    setFeedbackGiven(false);
    setFeedbackMsg('');
  }, [task]);

  const tableStats = (() => {
    if (!task.examTable?.expectedRows) return null;
    let total = 0;
    let correct = 0;
    task.examTable.expectedRows.forEach((row, rIdx) => {
      row.forEach((exp, cIdx) => {
        if (exp === null) return;
        total += 1;
        const val = tableValues[`${rIdx}-${cIdx}`] ?? '';
        if (isTableCellMatch(val, exp)) correct += 1;
      });
    });
    return { total, correct };
  })();

  const handleCheckSteps = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasInteractiveTextSteps || revealed || autoSolved) return;

    const nextResults: Record<number, boolean> = {};
    let wrongCount = 0;
    steps.forEach((step, idx) => {
      const ok = isStepAnswerMatch(stepInputs[idx] ?? '', step.answer ?? '');
      nextResults[idx] = ok;
      if (!ok) wrongCount += 1;
    });
    setStepResults(nextResults);

    // If the user also filled in any table cell, check the table as well.
    if (hasCheckableTable && Object.values(tableValues).some((v) => v.trim() !== '')) {
      setTableChecked(true);
    }

    if (wrongCount > 0) {
      setSubmitFeedback(
        steps.length === 1
          ? 'Leider nicht korrekt. Rechne noch mal nach oder lass dir die Lösung anzeigen!'
          : `${wrongCount} von ${steps.length} Teilantworten stimmen noch nicht. Korrigiere die markierten Felder oder lass dir die Lösung anzeigen!`,
      );
      return;
    }

    // All steps correct!
    setSubmitFeedback(null);
    setAutoSolved(true);
    setSolved(true);
    setFeedbackGiven(true);
    setRevealed(true);

    const token = localStorage.getItem('auth_token');
    if (user && token) {
      try {
        await fetch(`${API_BASE}/api/tasks/solve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ taskTypeId: task.type, outcome: 'solved' }),
        });
      } catch (err) {
        console.error('Fehler beim Speichern der gelösten Aufgabe:', err);
      }
      onSolved();
    } else {
      const saved = parseInt(localStorage.getItem('aufgabengenerator_score') ?? '0', 10);
      localStorage.setItem('aufgabengenerator_score', String(saved + 1));
      onSolved();
    }
  };

  const insertTableSymbol = (symbol: string) => {
    if (!task.examTable) return;
    let targetKey = focusedCell;
    if (!targetKey) {
      outer: for (let rIdx = 0; rIdx < task.examTable.rows.length; rIdx++) {
        for (let cIdx = 0; cIdx < task.examTable.rows[rIdx].length; cIdx++) {
          if (task.examTable.rows[rIdx][cIdx].trim() === '') {
            targetKey = `${rIdx}-${cIdx}`;
            break outer;
          }
        }
      }
    }
    if (!targetKey) return;

    const input = tableInputRefs.current[targetKey];
    const currentVal = tableValues[targetKey] ?? '';
    const start = input?.selectionStart ?? currentVal.length;
    const end = input?.selectionEnd ?? currentVal.length;
    const nextVal = currentVal.slice(0, start) + symbol + currentVal.slice(end);
    const nextCaret = start + symbol.length;

    setTableValues((prev) => ({ ...prev, [targetKey!]: nextVal }));
    setFocusedCell(targetKey);

    requestAnimationFrame(() => {
      const el = tableInputRefs.current[targetKey!];
      if (el) {
        el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  // Record the solve once the solution is revealed. We do NOT write immediately:
  // the user must self-report via the feedback buttons (which carry the `correct`
  // flag so a "Ich hatte es richtig" counts as a point). If the user reveals but
  // then leaves without answering, we record a neutral "revealed" (0 points) once.
  useEffect(() => {
    if (revealed && !solved) {
      setSolved(true);
      const token = localStorage.getItem('auth_token');
      if (!user || !token) {
        // Guest: count the engagement as a point immediately (no server write).
        const saved = parseInt(localStorage.getItem('aufgabengenerator_score') ?? '0', 10);
        localStorage.setItem('aufgabengenerator_score', String(saved + 1));
        onSolved();
      }
      // For logged-in users we deliberately do NOT refresh here: the point is
      // only awarded once they self-report via handleFeedback (or skip with a
      // neutral reveal). Refreshing now would show a stale 0-point state and
      // the user would never see themselves appear after clicking "Ich hatte
      // es richtig". handleFeedback / the skip handler call onSolved() once the
      // score is actually persisted.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed]);

  // After revealing the solution, the user self-reports whether they had it
  // right. "Ich hatte es richtig" is sent with correct:true so it counts as a
  // point; "Nein" is sent as a neutral reveal (0 points).
  const handleFeedback = async (hadItRight: boolean) => {
    const token = localStorage.getItem('auth_token');
    if (user && token) {
      try {
        await fetch(`${API_BASE}/api/tasks/solve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ taskTypeId: task.type, outcome: 'revealed', correct: hadItRight }),
        });
      } catch (err) {
        console.error('Feedback konnte nicht gespeichert werden:', err);
      }
    }
    setFeedbackGiven(true);
    setFeedbackMsg(
      hadItRight
        ? 'Super! Du bekommst einen Punkt für die Bestenliste. Beim nächsten Mal ohne Hilfe schaffst du es bestimmt auch ganz allein.'
        : 'Kein Problem — genau dafür ist die Lösung da. Versuch die nächste Aufgabe!'
    );
    // Refresh the leaderboard now that the point (or neutral reveal) is recorded
    // server-side, so the user actually appears / moves up.
    onSolved();
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 animate-fadeIn" id="step-task-runner">
      {solutionMode ? (
        <div className="glass-panel rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full border border-purple-500/25">
              {task.type}
            </span>
          </div>

          {task.prompt && (
            <h2 className="text-xl md:text-2xl font-bold font-display text-theme-primary mb-4 leading-snug">
              <LatexTextRenderer text={task.prompt} />
            </h2>
          )}

          <div className="mb-4">
            <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">
              Aufgabe
            </h3>
            <div className="p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto">
              {task.renderMode === 'tree' && task.tree ? (
                <div className="flex justify-center"><TreeRenderer tree={task.tree} /></div>
              ) : task.graph ? (
                <div className="flex justify-center"><GraphRenderer graph={task.graph} /></div>
              ) : (
                <div className="text-center py-2 min-w-0"><MathRenderer math={task.mathQuery} block /></div>
              )}
            </div>
          </div>

          <div className="mt-6 p-4 bg-theme-card border border-theme-border rounded-2xl">
            <p className="text-sm font-semibold text-theme-primary mb-1">Deine Antwort:</p>
            <p className="text-theme-secondary">
              {userAnswerProp && userAnswerProp.length > 0 ? (
                <LatexTextRenderer text={userAnswerProp} />
              ) : (
                <span className="text-theme-muted italic">keine Antwort abgegeben</span>
              )}
            </p>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => setSolutionExpanded((v) => !v)}
              className="flex items-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              {solutionExpanded ? 'Musterlösung ausblenden' : 'Musterlösung anzeigen'}
            </button>

            {solutionExpanded && (
              <div className="mt-3 p-4 bg-theme-card border border-theme-border rounded-2xl animate-fadeIn">
                <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-4">
                  Musterlösung (mit Zwischenschritten)
                </h3>
                {steps.length === 0 ? (
                  <p className="text-sm text-theme-muted">Keine Zwischenschritte verfügbar.</p>
                ) : (
                  steps.map((step, i) => (
                    <div key={i} className="mb-4 last:mb-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-xs font-bold px-2 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full">
                          Schritt {i + 1}
                        </span>
                        <span className="text-sm font-semibold text-theme-primary">
                          <LatexTextRenderer text={step.instruction} />
                        </span>
                        {step.annotation && (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 ml-auto">
                            {step.annotation}
                          </span>
                        )}
                      </div>
                      {step.kind === 'tree' && (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl overflow-x-auto">
                          <TreeRenderer tree={step.tree ?? null} />
                        </div>
                      )}
                      {step.kind === 'array' && (
                        <span className="inline-block px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 font-semibold">
                          [{step.array!.join(', ')}]
                        </span>
                      )}
                      {step.kind === 'text' && (
                        <span className="inline-block px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 font-semibold">
                          {step.answer}
                        </span>
                      )}
                      {step.kind === 'matrix' && step.matrix && (
                        <div className="inline-block px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                          <MathRenderer
                            math={`\\begin{pmatrix} ${step.matrix
                              .map((row) => row.map((x) => (x === Infinity ? '\\infty' : String(x))).join(' & '))
                              .join(' \\\\ ')} \\end{pmatrix}`}
                            block
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
                {task.explanation && task.explanation.length > 0 && (
                  <div className="mt-5 p-5 bg-theme-card border border-theme-border rounded-2xl animate-fadeIn">
                    <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-4">
                      Regeln & Rechenweg:
                    </h3>
                    <div className="space-y-3 text-theme-secondary text-sm md:text-base">
                      {task.explanation.map((line, idx) => (
                        <div key={idx} className="pb-3 last:pb-0 border-b last:border-0 border-theme-border">
                          <LatexTextRenderer text={line} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
      <>
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={onBackToSelector}
          className="flex items-center gap-1.5 text-sm font-semibold text-theme-muted hover:text-theme-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Zurück
        </button>
        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full">
          {task.type}
        </span>
      </div>

      <div className="glass-panel rounded-2xl p-6 md:p-8">
        {task.prompt && (
          <h2 className="text-xl md:text-2xl font-bold font-display text-theme-primary mb-4 leading-snug">
            <LatexTextRenderer text={task.prompt} />
          </h2>
        )}

        {/* Initial state (the task itself) */}
        <div className="mb-4">
          <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">
            Aufgabe
          </h3>
          <div className="p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto">
            {task.renderMode === 'tree' && task.tree ? (
              <div className="flex justify-center"><TreeRenderer tree={task.tree} /></div>
            ) : task.graph ? (
              <div className="flex justify-center"><GraphRenderer graph={task.graph} /></div>
            ) : (
              <div className="text-center py-2 min-w-0"><MathRenderer math={task.mathQuery} block /></div>
            )}
          </div>

          {task.examTable && (
            <div className="mt-4 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                {task.examTable.caption ? (
                  <p className="text-xs font-medium text-theme-muted">{task.examTable.caption}</p>
                ) : <span />}
                {(tableSupportsInfinity || hasCheckableTable) && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {tableSupportsInfinity && (
                      <>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => insertTableSymbol('∞')}
                          title="Unendlich-Zeichen (∞) in aktive Zelle einfügen"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/25 transition-colors cursor-pointer"
                        >
                          <span className="text-sm leading-none">∞</span> einfügen
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => insertTableSymbol('·')}
                          title="Fixiert-Punkt (·) in aktive Zelle einfügen"
                          className="inline-flex items-center justify-center px-2 py-1 text-xs font-semibold rounded-lg bg-theme-card hover:bg-[var(--card-hover)] text-theme-secondary border border-theme-border transition-colors cursor-pointer"
                        >
                          ·
                        </button>
                        <span className="text-[11px] text-theme-muted hidden sm:inline">
                          (oder „inf“ tippen)
                        </span>
                      </>
                    )}
                    {hasCheckableTable && (
                      <button
                        type="button"
                        onClick={() => setTableChecked(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-colors cursor-pointer shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" /> Tabelle prüfen
                      </button>
                    )}
                  </div>
                )}
              </div>
              <table className="w-full border-collapse text-xs sm:text-sm bg-theme-card rounded-xl overflow-hidden border border-theme-border">
                <thead>
                  <tr className="bg-theme-bg border-b border-theme-border">
                    {task.examTable.headers.map((h, i) => (
                      <th key={i} className="px-2.5 py-2 text-center font-semibold text-theme-primary border-r last:border-r-0 border-theme-border">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {task.examTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b last:border-b-0 border-theme-border">
                      {row.map((cell, cIdx) => {
                        const cellKey = `${rIdx}-${cIdx}`;
                        const expected = task.examTable?.expectedRows?.[rIdx]?.[cIdx] ?? null;
                        const val = tableValues[cellKey] ?? '';
                        const cellOk = tableChecked && expected !== null ? isTableCellMatch(val, expected) : null;
                        return (
                          <td
                            key={cIdx}
                            className={`p-1 text-center border-r last:border-r-0 border-theme-border text-theme-primary transition-colors ${
                              cellOk === true
                                ? 'bg-emerald-500/15'
                                : cellOk === false
                                ? 'bg-rose-500/15'
                                : ''
                            }`}
                          >
                            {cell.trim() !== '' ? (
                              <span className="inline-block px-2 py-1 font-medium">{cell}</span>
                            ) : (
                              <input
                                ref={(el) => {
                                  tableInputRefs.current[cellKey] = el;
                                }}
                                type="text"
                                value={val}
                                onFocus={() => setFocusedCell(cellKey)}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const next = tableSupportsInfinity ? raw.replace(/inf/gi, '∞') : raw;
                                  setTableValues((prev) => ({ ...prev, [cellKey]: next }));
                                  if (tableChecked) setTableChecked(false);
                                }}
                                aria-label={`${task.examTable!.headers[cIdx]} Zeile ${rIdx + 1}`}
                                className={`w-full min-w-[54px] px-1.5 py-1 text-center text-xs bg-transparent focus:bg-theme-input rounded outline-none font-medium ${
                                  cellOk === true
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : cellOk === false
                                    ? 'text-rose-700 dark:text-rose-300'
                                    : 'text-theme-primary'
                                }`}
                              />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {tableChecked && tableStats && (
                <div
                  className={`mt-2.5 px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 animate-fadeIn ${
                    tableStats.correct === tableStats.total
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {tableStats.correct === tableStats.total ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Tabelle vollständig korrekt! ({tableStats.correct} / {tableStats.total} Zellen)
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 shrink-0" />
                      Tabelle: {tableStats.correct} von {tableStats.total} Zellen korrekt. Rot markierte Felder noch einmal prüfen.
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {hasInteractiveTextSteps ? (
            <form onSubmit={handleCheckSteps} className="mt-5 space-y-3" id="step-answers-form">
              {steps.map((step, idx) => {
                const res = stepResults[idx];
                return (
                  <div key={idx} className="space-y-1.5">
                    <label
                      htmlFor={`step-answer-${idx}`}
                      className="block text-sm font-semibold text-theme-primary"
                    >
                      <LatexTextRenderer text={step.instruction} />
                    </label>
                    <div className="relative">
                      <input
                        id={`step-answer-${idx}`}
                        type="text"
                        autoComplete="off"
                        disabled={revealed || autoSolved}
                        value={stepInputs[idx] ?? ''}
                        onChange={(e) => {
                          setStepInputs((prev) => ({ ...prev, [idx]: e.target.value }));
                          if (stepResults[idx] !== undefined) {
                            setStepResults((prev) => ({ ...prev, [idx]: null }));
                          }
                          if (submitFeedback) setSubmitFeedback(null);
                        }}
                        placeholder={
                          revealed && !autoSolved
                            ? 'Gesperrt (Lösung wurde angezeigt)'
                            : task.inputHint && steps.length === 1
                            ? task.inputHint
                            : 'Antwort eingeben'
                        }
                        className={`w-full px-3.5 py-2.5 pr-10 bg-theme-input border rounded-xl text-sm sm:text-base font-semibold text-theme-primary placeholder-theme-muted focus:outline-none focus:ring-1 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                          res === true
                            ? 'border-emerald-500/60 focus:border-emerald-500 focus:ring-emerald-500'
                            : res === false
                            ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500'
                            : 'border-theme-border focus:border-purple-500 focus:ring-purple-500'
                        }`}
                      />
                      {res === true && (
                        <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {res === false && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-600 dark:text-rose-400" />
                      )}
                    </div>
                  </div>
                );
              })}

              {!revealed && !autoSolved && (
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={steps.some((_, idx) => !(stepInputs[idx] ?? '').trim())}
                    className="w-full sm:w-auto px-6 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 flex items-center justify-center gap-2 cursor-pointer"
                    id="submit-steps-btn"
                  >
                    {steps.length === 1 ? 'Antwort prüfen' : 'Antworten prüfen'}
                  </button>
                </div>
              )}

              {submitFeedback && !autoSolved && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                  <XCircle className="w-5 h-5 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>{submitFeedback}</div>
                </div>
              )}

              {autoSolved && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    Korrekt! Alle {steps.length === 1 ? 'Antworten stimmen' : `${steps.length} Teilantworten stimmen`}. Klicke auf „Nächste Aufgabe“, um fortzufahren.
                  </div>
                </div>
              )}
            </form>
          ) : (
            (() => {
              const list = task.taskList && task.taskList.length > 0
                ? task.taskList
                : steps.map((s) => s.instruction);
              if (list.length === 0) return null;
              return (
                <ol className="mt-3 list-[lower-alpha] list-inside space-y-1 text-sm text-theme-primary">
                  {list.map((item, i) => (
                    <li key={i}>
                      <LatexTextRenderer text={item.replace(/^\d+\.\s+/, '')} />
                    </li>
                  ))}
                </ol>
              );
            })()
          )}
        </div>

        {revealed ? (
          <div className="mt-4 p-4 bg-theme-card border border-theme-border rounded-2xl">
            <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-4">
              Lösung (mit Zwischenschritten)
            </h3>
            {steps.length === 0 ? (
              <p className="text-sm text-theme-muted">Keine Zwischenschritte verfügbar.</p>
            ) : (
              steps.map((step, i) => (
                <div key={i} className="mb-4 last:mb-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-bold px-2 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full">
                      Schritt {i + 1}
                    </span>
                    <span className="text-sm font-semibold text-theme-primary">
                      <LatexTextRenderer text={step.instruction} />
                    </span>
                    {step.annotation && (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 ml-auto">
                        {step.annotation}
                      </span>
                    )}
                  </div>
                  {step.kind === 'tree' && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl overflow-x-auto">
                      <TreeRenderer tree={step.tree ?? null} />
                    </div>
                  )}
                  {step.kind === 'array' && (
                    <span className="inline-block px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 font-semibold">
                      [{step.array!.join(', ')}]
                    </span>
                  )}
                  {step.kind === 'text' && (
                    <span className="inline-block px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 font-semibold">
                      {step.answer}
                    </span>
                  )}
                  {step.kind === 'matrix' && step.matrix && (
                    <div className="inline-block px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                      <MathRenderer
                        math={`\\begin{pmatrix} ${step.matrix
                          .map((row) => row.map((x) => (x === Infinity ? '\\infty' : String(x))).join(' & '))
                          .join(' \\\\ ')} \\end{pmatrix}`}
                        block
                      />
                    </div>
                  )}
                </div>
              ))
            )}
            {task.explanation && task.explanation.length > 0 && (
              <div className="mt-5 p-5 bg-theme-card border border-theme-border rounded-2xl animate-fadeIn">
                <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-4">
                  Regeln & Rechenweg:
                </h3>
                <div className="space-y-3 text-theme-secondary text-sm md:text-base">
                  {task.explanation.map((line, idx) => (
                    <div key={idx} className="pb-3 last:pb-0 border-b last:border-0 border-theme-border">
                      <LatexTextRenderer text={line} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  // If the solution was revealed but the user never self-reported,
                  // record a neutral reveal (0 points) before moving on.
                  if (revealed && !feedbackGiven) {
                    const token = localStorage.getItem('auth_token');
                    if (user && token) {
                      fetch(`${API_BASE}/api/tasks/solve`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify({ taskTypeId: task.type, outcome: 'revealed' }),
                      }).catch(() => {});
                    }
                    // Refresh so a neutral reveal (0 points) is reflected too.
                    onSolved();
                  }
                  onSkip();
                }}
                className="flex items-center gap-1 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:opacity-80 transition-opacity cursor-pointer"
              >
                Nächste Aufgabe <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {!autoSolved && !hasInteractiveTextSteps && (
              !feedbackGiven ? (
                <div className="mt-4 p-4 bg-theme-card border border-theme-border rounded-2xl animate-fadeIn">
                  <p className="text-sm font-semibold text-theme-primary mb-3">
                    Hattest du die Lösung richtig, bevor du sie dir angesehen hast?
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleFeedback(true)}
                      className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all cursor-pointer"
                    >
                      Ja, ich hatte es richtig
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFeedback(false)}
                      className="flex-1 px-4 py-2.5 bg-theme-card hover:bg-[var(--card-hover)] text-theme-primary font-semibold rounded-xl border border-theme-border transition-all cursor-pointer"
                    >
                      Nein, noch nicht
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-3.5 bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <div>{feedbackMsg}</div>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="flex justify-between items-center mt-6 pt-4 border-t border-theme-border">
            {!examMode && (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="flex items-center gap-2 text-sm font-semibold text-theme-muted hover:text-purple-600 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" /> Lösung anzeigen
              </button>
            )}
            {!examMode && (
              <button
                type="button"
                onClick={onSkip}
                className="flex items-center gap-2 text-sm font-semibold text-theme-muted hover:text-theme-primary transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> Neue Aufgabe
              </button>
            )}
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
};

export default StepTaskRunner;
