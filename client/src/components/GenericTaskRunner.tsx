import React, { useState, useEffect, useRef } from 'react';
import { MathRenderer, LatexTextRenderer } from './MathRenderer';
import { TreeRenderer } from './TreeRenderer';
import { GraphRenderer } from './GraphRenderer';
import { LineCodeRenderer } from './LineCodeRenderer';
import { QamConstellationRenderer } from './QamConstellationRenderer';
import { StepTaskRunner } from './StepTaskRunner';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, RefreshCw, ArrowLeft, Lock, Eye } from 'lucide-react';
import { API_BASE } from '../config';
import type { TaskData } from '../types';

interface GenericTaskRunnerProps {
  taskType: string;
  user: { id: string; username: string } | null;
  onSolved: () => void;
  onBackToSelector: () => void;
  /** When true (e.g. during an exam), solution reveal and skipping are disabled. */
  examMode?: boolean;
  /** In exam mode, the correctness of a submitted answer is reported here
   *  (so it can be scored later) WITHOUT showing any right/wrong feedback. */
  onAutoGrade?: (correct: boolean, answer: string) => void;
  /** When true, the runner renders a read-only model-solution view: it shows
   *  the user's submitted answer followed by the model solution, with no
   *  reveal/check/skip buttons — only a single expand/collapse control. */
  solutionMode?: boolean;
  /** The answer the user submitted (shown above the model solution). */
  userAnswer?: string;
  /** Optional pre-fetched task data (e.g. in exam mode) */
  task?: TaskData;
}

/**
 * Normalizes a user answer for comparison:
 * - strips all whitespace
 * - lowercases (so "X^2" === "x^2")
 * - normalizes the decimal separator (German "," -> ".")
 * This is a pragmatic first step. It does NOT evaluate equivalent math
 * expressions (e.g. "1/2" vs "0.5"); a real math parser would be needed for that.
 */
function normalizeInput(input: string): string {
  return input
    .replace(/\s+/g, '')
    .replace(',', '.')
    .toLowerCase();
}

/**
 * Parses a plain number or simple rational fraction (e.g. "-3/4", "0.5", "+2")
 * so equivalent numeric answers like "1/2" and "0,5" or "-0" and "0" match.
 */
function parseNumericValue(raw: string): number | null {
  const s = normalizeInput(raw);
  const frac = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
    return null;
  }
  if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) {
    const val = Number(s);
    return Number.isFinite(val) ? val : null;
  }
  return null;
}

function parseNumberList(raw: string): number[] | null {
  const trimmed = raw.trim().replace(/^\((.*)\)$/, '$1').replace(/^\[(.*)\]$/, '$1').trim();
  if (!trimmed.includes(',')) return null;
  const parts = trimmed.split(',').map((p) => p.trim());
  if (parts.some((p) => !/^[+-]?\d+(?:\.\d+)?$/.test(p))) return null;
  const nums = parts.map(Number);
  return nums.every((n) => Number.isFinite(n)) ? nums : null;
}

function isAnswerEquivalent(userInput: string, expectedAnswer: string): boolean {
  const normUser = normalizeInput(userInput);
  const normExpected = normalizeInput(expectedAnswer);
  if (normUser === normExpected) return true;

  const numUser = parseNumericValue(userInput);
  const numExpected = parseNumericValue(expectedAnswer);
  if (numUser !== null && numExpected !== null) {
    return Math.abs(numUser - numExpected) < 1e-6;
  }

  const listUser = parseNumberList(userInput);
  const listExpected = parseNumberList(expectedAnswer);
  if (listUser && listExpected && listUser.length === listExpected.length) {
    return listUser.every((v, i) => Math.abs(v - listExpected[i]) < 1e-6);
  }
  return false;
}

export const GenericTaskRunner: React.FC<GenericTaskRunnerProps> = ({
  taskType,
  user,
  onSolved,
  onBackToSelector,
  examMode = false,
  onAutoGrade,
  solutionMode = false,
  userAnswer: userAnswerProp,
  task: initialTask,
}) => {
  const [task, setTask] = useState<TaskData | null>(initialTask ?? null);
  const [loading, setLoading] = useState<boolean>(!initialTask);
  const [error, setError] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [intermediateValues, setIntermediateValues] = useState<Record<string, string>>({});
  const [intermediateChecked, setIntermediateChecked] = useState<boolean>(false);
  const [drawnLevels, setDrawnLevels] = useState<number[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [revealFeedbackGiven, setRevealFeedbackGiven] = useState<boolean>(false);
  const [revealFeedbackMsg, setRevealFeedbackMsg] = useState<string>('');
  // In solution mode the model solution is shown in a collapsible panel.
  const [solutionExpanded, setSolutionExpanded] = useState<boolean>(!solutionMode);

  const [localScore, setLocalScore] = useState<number>(() => {
    const saved = localStorage.getItem('aufgabengenerator_score');
    return saved ? parseInt(saved, 10) : 0;
  });

  const inputRef = useRef<HTMLInputElement>(null);

  // A task is auto-graded when the system can check the answer itself (free-text
  // `answer` or multiple-choice `choices`). For those, the user already knows
  // whether they were right, so the "Ich hatte es richtig" self-report buttons
  // are pointless. They only make sense for tasks where the user must manually
  // compare their answer against the model solution (tree/graph/matrix).
  const isAutoGraded = !!task && ((!!task.answer && task.answer.length > 0) || (!!task.choices && task.choices.length > 0));

  const fetchTask = async () => {
    try {
      setLoading(true);
      setError(null);
      setUserAnswer('');
      setIntermediateValues({});
      setIntermediateChecked(false);
      setSelectedChoice(null);
      setStatus('idle');
      setShowSolution(false);
      setIsLocked(false); // Reset lock state for the new task
      setRevealFeedbackGiven(false);
      setRevealFeedbackMsg('');

      const response = await fetch(`${API_BASE}/api/tasks/${taskType}`);
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error?.message || 'Fehler beim Abrufen der Aufgabe');
      }

      const data = await response.json();
      setTask(data);

      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } catch (err: any) {
      setError(err.message || 'Verbindung zum Server fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTask) {
      setTask(initialTask);
      setIntermediateValues({});
      setIntermediateChecked(false);
      setLoading(false);
    } else {
      fetchTask();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskType, initialTask]);

  useEffect(() => {
    if (task?.lineCode?.mode === 'encode') {
      const len = task.lineCode.levels.length;
      if (examMode && userAnswerProp) {
        const parsed = userAnswerProp.split(',').map((s) => Number(s.trim()));
        if (parsed.length === len && parsed.every((n) => Number.isFinite(n))) {
          setDrawnLevels(parsed);
          setUserAnswer(parsed.join(','));
          return;
        }
      }
      const zeros = Array.from({ length: len }, () => 0);
      setDrawnLevels(zeros);
      setUserAnswer(zeros.join(','));
    } else {
      setDrawnLevels([]);
    }
  }, [task, examMode, userAnswerProp]);

  useEffect(() => {
    if (examMode && userAnswerProp !== undefined && task) {
      const isChoiceTask = !!task.choices && task.choices.length > 0;
      if (isChoiceTask) {
        setSelectedChoice(userAnswerProp || null);
      } else {
        setUserAnswer(userAnswerProp || '');
      }
      setExamSubmitted(!!userAnswerProp);
    }
  }, [userAnswerProp, examMode, task]);

  useEffect(() => {
    if (examMode || solutionMode || status !== 'correct') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        fetchTask();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, examMode, solutionMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || isLocked) return;

    // Multiple-choice tasks compare the selected option id with `answer`.
    const isChoiceTask = !!task.choices && task.choices.length > 0;
    let correct = false;
    if (isChoiceTask) {
      if (selectedChoice === null) return;
      correct = selectedChoice === task.answer;
    } else {
      if (userAnswer.trim() === '') return;
      correct = isAnswerEquivalent(userAnswer, task.answer);
    }

    // In exam mode we must NOT reveal whether the answer was right or wrong.
    // We only report the result silently (for later scoring) and stop here.
    if (examMode) {
      onAutoGrade?.(correct, isChoiceTask ? (selectedChoice ?? '') : userAnswer);
      setExamSubmitted(true);
      return;
    }

    if (task.intermediateFields && task.intermediateFields.length > 0) {
      setIntermediateChecked(true);
    }

    if (correct) {
      setStatus('correct');
    } else {
      setStatus('incorrect');
      return;
    }

    const token = localStorage.getItem('auth_token');
    if (user && token) {
      try {
        const response = await fetch(`${API_BASE}/api/tasks/solve`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ taskTypeId: task.type }),
        });

        if (response.ok) {
          onSolved();
        }
      } catch (err) {
        console.error('Fehler beim Speichern der gelösten Aufgabe:', err);
      }
    } else {
      const newScore = localScore + 1;
      setLocalScore(newScore);
      localStorage.setItem('aufgabengenerator_score', newScore.toString());
      onSolved();
    }
  };

  const handleRevealSolution = () => {
    setShowSolution(true);
    setIsLocked(true);
  };

  // After revealing the solution, the user self-reports whether they had it
  // right. This is recorded as outcome "revealed" (0 points, not ranked) so the
  // leaderboard reflects genuine solves only, but the engagement is tracked.
  const handleRevealFeedback = async (hadItRight: boolean) => {
    if (!task) return;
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
    setRevealFeedbackGiven(true);
    if (hadItRight) {
      setRevealFeedbackMsg('Super! Du bekommst einen Punkt für die Bestenliste. Beim nächsten Mal ohne Hilfe schaffst du es bestimmt auch ganz allein.');
    } else {
      setRevealFeedbackMsg('Kein Problem — genau dafür ist die Lösung da. Versuch die nächste Aufgabe!');
    }
    // Refresh the leaderboard now that the point (or neutral reveal) is recorded
    // server-side, so the user actually appears / moves up.
    onSolved();
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 animate-fadeIn" id="generic-task-solver">
      {solutionMode ? (
        <div className="glass-panel rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full border border-purple-500/25">
              {task?.type}
            </span>
          </div>

          {task?.prompt && (
            <h2 className="text-xl md:text-2xl font-bold font-display text-theme-primary mb-6 leading-snug">
              <LatexTextRenderer text={task.prompt} />
            </h2>
          )}

          {task?.mathQuery && (
            <div className="flex justify-center my-8 select-none px-4 md:px-8 transition-transform min-w-0">
              <div className="w-full max-w-2xl text-center">
                <MathRenderer math={task.mathQuery} block />
              </div>
            </div>
          )}

          {task?.choices && task.choices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
              {task.choices.map((choice) => {
                const isSelected = userAnswerProp === choice.id;
                return (
                  <div
                    key={choice.id}
                    className={`p-3 bg-theme-card border rounded-2xl overflow-x-auto ${
                      isSelected ? 'border-purple-500 ring-2 ring-purple-500/30' : 'border-theme-border'
                    }`}
                  >
                    {choice.tree ? (
                      <TreeRenderer tree={choice.tree} />
                    ) : (
                      <div className="text-center py-4"><MathRenderer math={choice.caption ?? ''} block /></div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : null}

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
                <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-3">
                  Musterlösung
                </h3>
                {task?.explanation && task.explanation.length > 0 ? (
                  <div className="space-y-2 text-theme-secondary text-sm">
                    {task.explanation.map((step, idx) => (
                      <div key={idx} className="pb-2 last:pb-0 border-b last:border-0 border-theme-border">
                        <LatexTextRenderer text={step} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-theme-muted">
                    {isAutoGraded ? (
                      <>Lösung: <LatexTextRenderer text={task?.answer ?? ''} /></>
                    ) : (
                      'Keine schriftliche Musterlösung verfügbar.'
                    )}
                  </p>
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
          <ArrowLeft className="w-4 h-4" /> Zurück zur Fächerauswahl
        </button>
      </div>

      <div className="glass-panel rounded-2xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
            <p className="text-theme-muted text-sm font-semibold">Neue Aufgabe wird generiert...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-rose-600 dark:text-rose-400 text-sm mb-4 bg-rose-500/10 py-3 px-4 rounded-xl border border-rose-500/20">
              {error}
            </div>
            <button
              onClick={fetchTask}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-card hover:bg-[var(--card-hover)] text-theme-primary rounded-xl font-bold border border-theme-border transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Erneut versuchen
            </button>
          </div>
        ) : task ? (
          task.steps && task.steps.length > 0 ? (
            <StepTaskRunner
              task={task}
              user={user}
              onSolved={onSolved}
              onBackToSelector={onBackToSelector}
              onSkip={fetchTask}
            />
          ) : (
          <div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full border border-purple-500/25">
                {task.type}
              </span>
            </div>

            {task.prompt && (
              <h2 className="text-xl md:text-2xl font-bold font-display text-theme-primary mb-6 leading-snug">
                <LatexTextRenderer text={task.prompt} />
              </h2>
            )}

            <div className="flex justify-center my-8 select-none px-4 md:px-8 transition-transform min-w-0" id="task-math-expression">
              <div className="w-full max-w-2xl text-center">
                <MathRenderer math={task.mathQuery} block />
              </div>
            </div>

            {task.renderMode === 'tree' && task.tree ? (
              <div className="my-6 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto" id="task-tree-question">
                <TreeRenderer tree={task.tree} />
              </div>
            ) : null}

            {task.graph ? (
              <div className="my-6 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto flex justify-center" id="task-graph-question">
                <GraphRenderer graph={task.graph} />
              </div>
            ) : null}

            {task.lineCode ? (
              <div className="my-6 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto" id="task-linecode-question">
                <LineCodeRenderer
                  lineCode={task.lineCode}
                  showSignal={Boolean(task.lineCode.showInQuestion || showSolution || status === 'correct' || solutionMode)}
                  showBits={Boolean(
                    (task.lineCode.showBitsInQuestion !== undefined
                      ? task.lineCode.showBitsInQuestion
                      : !task.lineCode.showInQuestion) ||
                      showSolution ||
                      status === 'correct' ||
                      solutionMode,
                  )}
                  interactive={task.lineCode.mode === 'encode' && status !== 'correct' && !isLocked && !solutionMode}
                  userLevels={task.lineCode.mode === 'encode' ? drawnLevels : undefined}
                  onChangeLevels={(next) => {
                    setDrawnLevels(next);
                    setUserAnswer(next.join(','));
                  }}
                  hideEncodingTitle={
                    task.lineCode.mode === 'identify' && !showSolution && status !== 'correct' && !solutionMode
                  }
                />
              </div>
            ) : null}

            {task.qamConstellation ? (
              <div className="my-6 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto flex justify-center" id="task-qam-question">
                <QamConstellationRenderer constellation={task.qamConstellation} />
              </div>
            ) : null}

            {task.choices && task.choices.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6" id="task-choices">
                {task.choices.map((choice) => {
                  const isSelected = selectedChoice === choice.id;
                  const isCorrectChoice = choice.id === task.answer;
                  const showCorrect = status === 'correct' && isCorrectChoice;
                  const showWrong = status === 'incorrect' && isSelected;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={status === 'correct' || isLocked}
                      onClick={() => setSelectedChoice(choice.id)}
                      className={`p-3 bg-theme-card border rounded-2xl overflow-x-auto transition-all cursor-pointer ${
                        showCorrect
                          ? 'border-emerald-500 ring-2 ring-emerald-500/40'
                          : showWrong
                          ? 'border-rose-500 ring-2 ring-rose-500/40'
                          : isSelected
                          ? 'border-purple-500 ring-2 ring-purple-500/30'
                          : 'border-theme-border hover:border-purple-400'
                      }`}
                    >
                      {choice.tree ? (
                        <TreeRenderer tree={choice.tree} />
                      ) : choice.caption && /[\\$]/.test(choice.caption) ? (
                        <div className="text-center py-4"><MathRenderer math={choice.caption} block /></div>
                      ) : (
                        <div className="text-center py-3 text-sm font-semibold text-theme-primary">{choice.caption ?? ''}</div>
                      )}
                      {choice.caption && choice.tree ? (
                        <div className="text-center text-xs text-theme-muted mt-1">{choice.caption}</div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              {task.intermediateFields && task.intermediateFields.length > 0 && (
                <div className="p-4 bg-theme-card border border-theme-border rounded-2xl space-y-3" id="task-intermediate-fields">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                      Zwischenlösungen (optional)
                    </span>
                    {!examMode && !solutionMode && status !== 'correct' && !isLocked && (
                      <button
                        type="button"
                        onClick={() => setIntermediateChecked(true)}
                        disabled={!Object.values(intermediateValues).some((v) => v.trim() !== '')}
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/25 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Zwischenschritte prüfen
                      </button>
                    )}
                  </div>
                  <div className={`grid gap-3 ${task.intermediateFields.length >= 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'}`}>
                    {task.intermediateFields.map((field) => {
                      const val = intermediateValues[field.id] ?? '';
                      const hasVal = val.trim() !== '';
                      const canCheck = !examMode && intermediateChecked && hasVal && field.expected !== undefined;
                      const isFieldCorrect = canCheck ? isAnswerEquivalent(val, field.expected!) : null;
                      return (
                        <div key={field.id} className="space-y-1">
                          <label
                            htmlFor={`intermediate-${field.id}`}
                            className="block text-xs font-semibold text-theme-secondary"
                          >
                            <LatexTextRenderer text={field.label} />
                          </label>
                          <div className="relative">
                            <input
                              id={`intermediate-${field.id}`}
                              type="text"
                              autoComplete="off"
                              disabled={status === 'correct' || isLocked}
                              value={val}
                              onChange={(e) => {
                                setIntermediateValues((prev) => ({ ...prev, [field.id]: e.target.value }));
                                if (intermediateChecked) setIntermediateChecked(false);
                              }}
                              placeholder={field.placeholder ?? 'Zwischenergebnis'}
                              className={`w-full px-3 py-2 pr-8 bg-theme-input border rounded-xl text-sm text-theme-primary placeholder-theme-muted focus:outline-none focus:ring-1 transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed ${
                                isFieldCorrect === true
                                  ? 'border-emerald-500/60 focus:border-emerald-500 focus:ring-emerald-500'
                                  : isFieldCorrect === false
                                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500'
                                  : 'border-theme-border focus:border-purple-500 focus:ring-purple-500'
                              }`}
                            />
                            {isFieldCorrect === true && (
                              <CheckCircle2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            )}
                            {isFieldCorrect === false && (
                              <XCircle className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-600 dark:text-rose-400" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                {task.choices && task.choices.length > 0 ? null : task.lineCode?.mode === 'encode' ? (
                  <button
                    type="button"
                    disabled={status === 'correct' || isLocked}
                    onClick={() => {
                      const zeros = Array.from({ length: task.lineCode!.levels.length }, () => 0);
                      setDrawnLevels(zeros);
                      setUserAnswer(zeros.join(','));
                    }}
                    className="px-4 py-3.5 bg-theme-card hover:bg-[var(--card-hover)] border border-theme-border rounded-xl text-theme-secondary hover:text-theme-primary font-semibold text-sm transition-colors cursor-pointer disabled:opacity-40"
                  >
                    Zeichnung zurücksetzen
                  </button>
                ) : (
                  <div className="relative flex-grow">
                    <input
                      ref={inputRef}
                      type="text"
                      autoComplete="off"
                      disabled={status === 'correct' || isLocked}
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder={isLocked ? 'Gesperrt (Lösung wurde angezeigt)' : 'Ergebnis eingeben'}
                      className="w-full px-4 py-3.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-semibold text-lg disabled:opacity-60 disabled:cursor-not-allowed"
                      id="task-answer-input"
                    />
                    {!examMode && status === 'correct' && (
                      <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {!examMode && status === 'incorrect' && (
                      <XCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-rose-600 dark:text-rose-400" />
                    )}
                    {isLocked && status !== 'correct' && (
                      <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
                    )}
                  </div>
                )}

                {examMode ? (
                  <button
                    type="submit"
                    disabled={task.choices && task.choices.length > 0 ? selectedChoice === null : userAnswer.trim() === ''}
                    className="w-full sm:w-auto px-6 py-3.5 bg-violet-600 hover:bg-violet-500 disabled:from-purple-800 disabled:to-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 flex items-center justify-center gap-2 cursor-pointer"
                    id="submit-answer-btn"
                  >
                    {examSubmitted ? 'Antwort aktualisieren' : 'Antwort abgeben'}
                  </button>
                ) : status !== 'correct' && !isLocked ? (
                  <button
                    type="submit"
                    disabled={task.choices && task.choices.length > 0 ? selectedChoice === null : userAnswer.trim() === ''}
                    className="w-full sm:w-auto px-6 py-3.5 bg-violet-600 hover:bg-violet-500 disabled:from-purple-800 disabled:to-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 flex items-center justify-center gap-2 cursor-pointer"
                    id="submit-answer-btn"
                  >
                    Antwort prüfen
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={fetchTask}
                    className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer animate-fadeIn"
                    id="next-task-btn"
                  >
                    Nächste Aufgabe <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </form>

            {task.inputHint && (
              <div className="mt-3 text-xs text-theme-muted font-medium">
                <LatexTextRenderer text={task.inputHint} />
              </div>
            )}

            {!examMode && status === 'incorrect' && (
              <div className="mt-4 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                <XCircle className="w-5 h-5 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                <div>
                  Leider nicht korrekt. Rechne noch mal nach oder lass dir den Rechenweg anzeigen!
                </div>
              </div>
            )}
            {!examMode && status === 'correct' && (
              <div className="mt-4 p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  Korrekt! Hervorragende Arbeit. Klicke auf "Nächste Aufgabe", um fortzufahren.
                </div>
              </div>
            )}
            {isLocked && status !== 'correct' && (
              <div className="mt-4 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-500 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                <Lock className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                <div>
                  Der Rechenweg wurde angezeigt. Wenn du die Lösung richtig hattest, gibt dir die Einschätzung unten einen Punkt für die Bestenliste. Sonst einfach die nächste Aufgabe probieren!
                </div>
              </div>
            )}

            {isLocked && status !== 'correct' && showSolution && !revealFeedbackGiven && !isAutoGraded && (
              <div className="mt-4 p-4 bg-theme-card border border-theme-border rounded-2xl animate-fadeIn">
                <p className="text-sm font-semibold text-theme-primary mb-3">
                  Hattest du die Lösung richtig, bevor du sie dir angesehen hast?
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleRevealFeedback(true)}
                    className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    Ja, ich hatte es richtig
                  </button>
                  <button
                    type="button"
 onClick={() => handleRevealFeedback(false)}
                    className="flex-1 px-4 py-2.5 bg-theme-card hover:bg-[var(--card-hover)] text-theme-primary font-semibold rounded-xl border border-theme-border transition-all cursor-pointer"
                  >
                    Nein, noch nicht
                  </button>
                </div>
              </div>
            )}

            {isLocked && status !== 'correct' && revealFeedbackGiven && !isAutoGraded && (
              <div className="mt-4 p-3.5 bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 rounded-xl text-sm font-bold flex items-start gap-2.5 animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <div>{revealFeedbackMsg}</div>
              </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-3 mt-8 pt-6 border-t border-theme-border">
              {!examMode && (
                <button
                  type="button"
                  onClick={handleRevealSolution}
                  disabled={showSolution}
                  className={`flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
                    showSolution ? 'text-purple-600 dark:text-purple-400' : 'text-theme-muted hover:text-purple-600'
                  }`}
                  id="show-solution-btn"
                >
                  <HelpCircle className="w-4 h-4" />
                  {showSolution ? 'Lösung angezeigt' : 'Rechenweg anzeigen'}
                </button>
              )}

              {status !== 'correct' && !examMode && (
                <button
                  type="button"
                  onClick={() => {
                    // If the solution was revealed but the user never self-reported,
                    // record a neutral reveal (0 points) before loading a new task.
                    if (showSolution && !revealFeedbackGiven) {
                      const token = localStorage.getItem('auth_token');
                      if (user && token && task) {
                        fetch(`${API_BASE}/api/tasks/solve`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                          body: JSON.stringify({ taskTypeId: task.type, outcome: 'revealed' }),
                        }).catch(() => {});
                      }
                    }
                    fetchTask();
                  }}
                  className="flex items-center gap-2 text-sm font-semibold text-theme-muted hover:text-theme-primary transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" /> Überspringen
                </button>
              )}
            </div>

            {showSolution && task.explanation && (
              <div className="mt-6 p-5 bg-theme-card border border-theme-border rounded-2xl animate-fadeIn">
                <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-4">
                  Rechenweg:
                </h3>
                <div className="space-y-3 text-theme-secondary text-sm md:text-base">
                  {task.explanation.map((step, idx) => (
                    <div key={idx} className="pb-3 last:pb-0 border-b last:border-0 border-theme-border">
                      <LatexTextRenderer text={step} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )
        ) : null}
      </div>
      </>
      )}
    </div>
  );
};

export default GenericTaskRunner;
