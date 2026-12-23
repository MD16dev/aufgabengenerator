import React from 'react';
import { AlertTriangle, Award, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { LatexTextRenderer, MathRenderer } from './MathRenderer';
import type { BukProblemBoxJSON, BukProofItemJSON } from '../types';

export const BukSourceBadge: React.FC<{
  sourceKind: 'original' | 'generated';
  sourceLabel: string;
}> = ({ sourceKind, sourceLabel }) => {
  const isOriginal = sourceKind === 'original';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
        isOriginal
          ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
          : 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30'
      }`}
    >
      {isOriginal ? <Award className="w-3 h-3 shrink-0" /> : <Sparkles className="w-3 h-3 shrink-0" />}
      <span>{sourceLabel}</span>
    </span>
  );
};

type ParsedBlock =
  | { kind: 'code'; content: string }
  | { kind: 'math'; content: string }
  | { kind: 'text'; lines: string[] };

/**
 * Splits markdown/LaTeX text into top-level blocks: fenced ``` code blocks,
 * standalone multi-line $$...$$ display math blocks, and text paragraphs.
 */
function splitIntoBlocks(text: string): ParsedBlock[] {
  const rawLines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ParsedBlock[] = [];
  let textBuf: string[] = [];

  const flushText = () => {
    if (textBuf.length > 0) {
      blocks.push({ kind: 'text', lines: textBuf });
      textBuf = [];
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // Fenced code block: ``` ... ```
    if (trimmed.startsWith('```')) {
      flushText();
      const codeLines: string[] = [];
      i++;
      while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) {
        codeLines.push(rawLines[i]);
        i++;
      }
      blocks.push({ kind: 'code', content: codeLines.join('\n') });
      continue;
    }

    // Standalone multi-line display math block: $$ ... $$
    if (trimmed === '$$') {
      flushText();
      const mathLines: string[] = [];
      i++;
      while (i < rawLines.length && rawLines[i].trim() !== '$$') {
        mathLines.push(rawLines[i]);
        i++;
      }
      blocks.push({ kind: 'math', content: mathLines.join('\n').trim() });
      continue;
    }

    // Standalone single-line display math block: $$...$$
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4 && trimmed.indexOf('$$', 2) === trimmed.length - 2) {
      flushText();
      blocks.push({ kind: 'math', content: trimmed.slice(2, -2).trim() });
      continue;
    }

    // Blank line separates paragraphs
    if (trimmed === '') {
      flushText();
      continue;
    }

    textBuf.push(line);
  }

  flushText();
  return blocks;
}

export const BukMultilineText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const blocks = splitIntoBlocks(text);

  return (
    <div className={`space-y-2.5 ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.kind === 'code') {
          return (
            <pre
              key={bIdx}
              className="p-3.5 rounded-xl bg-theme-bg border border-theme-border text-xs sm:text-sm font-mono text-theme-primary overflow-x-auto leading-relaxed"
            >
              {block.content}
            </pre>
          );
        }

        if (block.kind === 'math') {
          return <MathRenderer key={bIdx} math={block.content} block />;
        }

        return (
          <div key={bIdx} className="space-y-1.5">
            {block.lines.map((line, lIdx) => {
              const indent = line.length - line.trimStart().length;
              const trimmed = line.trim();

              // Bullet list item: "- ..." or "• ..."
              const bulletMatch = trimmed.match(/^[-•]\s+(.+)$/);
              if (bulletMatch) {
                return (
                  <div
                    key={lIdx}
                    className={`flex items-start gap-2 ${indent >= 2 ? 'pl-5' : 'pl-1'}`}
                  >
                    <span className="text-violet-500 dark:text-violet-400 font-bold select-none leading-relaxed">
                      •
                    </span>
                    <div className="flex-1 min-w-0">
                      <LatexTextRenderer text={bulletMatch[1]} />
                    </div>
                  </div>
                );
              }

              // Numbered list item: "1. ..."
              const numMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
              if (numMatch) {
                return (
                  <div
                    key={lIdx}
                    className={`flex items-start gap-2 ${indent >= 2 ? 'pl-5' : 'pl-1'}`}
                  >
                    <span className="font-semibold text-theme-primary tabular-nums shrink-0 leading-relaxed min-w-[1.25rem]">
                      {numMatch[1]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <LatexTextRenderer text={numMatch[2]} />
                    </div>
                  </div>
                );
              }

              return (
                <div key={lIdx}>
                  <LatexTextRenderer text={trimmed} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const BukProblemBoxView: React.FC<{ box: BukProblemBoxJSON }> = ({ box }) => (
  <div className="rounded-xl border border-theme-border bg-theme-bg/80 overflow-hidden shadow-xs">
    <div className="px-4 py-2 bg-violet-500/10 border-b border-theme-border flex items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
        <LatexTextRenderer text={box.name} />
      </span>
    </div>
    <div className="px-4 py-3 space-y-2 text-sm text-theme-primary">
      <div className="grid grid-cols-1 sm:grid-cols-[5.5rem_1fr] gap-x-3 gap-y-0.5 items-baseline">
        <span className="text-xs font-bold uppercase tracking-wide text-theme-muted">Eingabe:</span>
        <div className="min-w-0">
          <LatexTextRenderer text={box.input} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[5.5rem_1fr] gap-x-3 gap-y-0.5 items-baseline">
        <span className="text-xs font-bold uppercase tracking-wide text-theme-muted">Frage:</span>
        <div className="min-w-0">
          <LatexTextRenderer text={box.question} />
        </div>
      </div>
      {box.note && (
        <div className="pt-1.5 mt-1 border-t border-theme-border/60 text-xs text-theme-muted italic">
          <LatexTextRenderer text={box.note} />
        </div>
      )}
    </div>
  </div>
);

const getCellInputStyle = (val: string): string => {
  const trimmed = val.trim().toUpperCase();
  if (trimmed.startsWith('J')) {
    return 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300';
  }
  if (trimmed.startsWith('N')) {
    return 'bg-rose-500/10 border-rose-500/40 text-rose-700 dark:text-rose-300';
  }
  if (trimmed === '-' || trimmed === '–' || trimmed === '—') {
    return 'bg-theme-bg border-theme-border text-theme-muted';
  }
  return 'bg-theme-input border-theme-border text-theme-primary';
};

interface BukTableViewProps {
  headers: string[];
  rows: string[][];
  interactive?: boolean;
  readOnly?: boolean;
  values?: Record<string, string>;
  onChange?: (key: string, value: string) => void;
  onReset?: () => void;
}

const BukTableView: React.FC<BukTableViewProps> = ({
  headers,
  rows,
  interactive = false,
  readOnly = false,
  values,
  onChange,
  onReset,
}) => {
  const hasAnyFilled = Boolean(
    values && Object.values(values).some((v) => v.trim().length > 0),
  );

  return (
    <div className="my-3 space-y-1.5">
      {interactive && !readOnly && (
        <div className="flex items-center justify-between text-[11px] text-theme-muted px-0.5">
          <span>Einträge direkt ausfüllbar (z. B. J, N, – oder mit Bedingungsnummer wie J (1))</span>
          {hasAnyFilled && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="text-violet-600 dark:text-violet-400 hover:underline font-medium cursor-pointer shrink-0 ml-2"
            >
              Tabelle leeren
            </button>
          )}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-theme-border">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-violet-500/10 border-b border-theme-border">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className={`px-2.5 py-2 font-bold text-theme-primary whitespace-nowrap ${
                    i > 0 ? 'text-center' : ''
                  }`}
                >
                  <LatexTextRenderer text={h} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border/60">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="bg-theme-card/50">
                {row.map((cell, cIdx) => {
                  const isFillable = interactive && cIdx > 0 && (cell.trim() === '?' || cell.trim() === '');
                  const key = `${rIdx}-${cIdx}`;
                  const userVal = values?.[key] ?? '';

                  if (isFillable) {
                    return (
                      <td key={cIdx} className="px-1.5 py-1.5 text-center">
                        {readOnly ? (
                          <span
                            className={`inline-block min-w-[2.75rem] px-2 py-1 rounded-md border text-xs font-semibold ${
                              userVal.trim()
                                ? getCellInputStyle(userVal)
                                : 'border-transparent text-theme-muted'
                            }`}
                          >
                            {userVal.trim() || '—'}
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={userVal}
                            onChange={(e) => onChange?.(key, e.target.value)}
                            placeholder="?"
                            aria-label={`${row[0]} – ${headers[cIdx]}`}
                            className={`w-full min-w-[3.4rem] max-w-[6.5rem] text-center px-1.5 py-1 rounded-md border text-xs font-semibold placeholder:text-theme-muted/50 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-colors ${getCellInputStyle(
                              userVal,
                            )}`}
                          />
                        )}
                      </td>
                    );
                  }

                  return (
                    <td
                      key={cIdx}
                      className={`px-2.5 py-2 whitespace-nowrap ${
                        cIdx === 0
                          ? 'font-bold text-theme-primary'
                          : 'text-theme-secondary text-center'
                      }`}
                    >
                      <LatexTextRenderer text={cell} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface BukProofStatementProps {
  item: BukProofItemJSON;
  showBadges?: boolean;
  /** When true (e.g. inside ExamPage), renders directly without a nested outer card box. */
  embedded?: boolean;
  tableValues?: Record<string, string>;
  onTableChange?: (key: string, value: string) => void;
  onTableReset?: () => void;
  tableReadOnly?: boolean;
}

export const BukProofStatement: React.FC<BukProofStatementProps> = ({
  item,
  showBadges = true,
  embedded = false,
  tableValues,
  onTableChange,
  onTableReset,
  tableReadOnly = false,
}) => {
  const diffColor =
    item.difficulty === 'Basis'
      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
      : item.difficulty === 'Klausur'
      ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
      : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25';

  const body = (
    <>
      <BukMultilineText
        text={item.statement}
        className="text-sm sm:text-base text-theme-primary leading-relaxed"
      />

      {item.problemBoxes && item.problemBoxes.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {item.problemBoxes.map((box, idx) => (
            <BukProblemBoxView key={idx} box={box} />
          ))}
        </div>
      )}

      {item.codeBlock && (
        <pre className="p-3.5 rounded-xl bg-theme-bg border border-theme-border text-xs sm:text-sm font-mono text-theme-primary overflow-x-auto leading-relaxed">
          {item.codeBlock}
        </pre>
      )}

      {item.table && (
        <BukTableView
          headers={item.table.headers}
          rows={item.table.rows}
          interactive={Boolean(onTableChange || tableReadOnly)}
          readOnly={tableReadOnly}
          values={tableValues}
          onChange={onTableChange}
          onReset={onTableReset}
        />
      )}
    </>
  );

  if (embedded) {
    return <div className="space-y-3">{body}</div>;
  }

  return (
    <div className="space-y-3">
      {showBadges && (
        <div className="flex flex-wrap items-center gap-2">
          <BukSourceBadge sourceKind={item.sourceKind} sourceLabel={item.sourceLabel} />
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${diffColor}`}>
            {item.difficulty}
          </span>
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-theme-bg text-theme-muted border border-theme-border">
            <LatexTextRenderer text={item.topic} />
          </span>
        </div>
      )}

      <div className="p-5 rounded-xl bg-theme-card border border-theme-border space-y-3">
        {body}
      </div>
    </div>
  );
};

export const BukProofHints: React.FC<{ hints: string[]; revealedCount: number }> = ({
  hints,
  revealedCount,
}) => {
  if (revealedCount <= 0 || hints.length === 0) return null;
  return (
    <div className="space-y-2.5 animate-fadeIn">
      {hints.slice(0, revealedCount).map((hint, idx) => (
        <div
          key={idx}
          className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/25 flex items-start gap-3"
        >
          <Lightbulb className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-theme-primary">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 block mb-1">
              Hinweis {idx + 1} / {hints.length}
            </span>
            <BukMultilineText text={hint} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const BukProofSolution: React.FC<{ item: BukProofItemJSON }> = ({ item }) => (
  <div className="space-y-4 animate-fadeIn">
    <div className="p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/30 space-y-3">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        Musterlösung (Schritt für Schritt)
      </div>

      <div className="space-y-3 text-sm sm:text-base text-theme-primary leading-relaxed">
        {item.solutionSteps.map((step, idx) => (
          <div
            key={idx}
            className="pb-3 last:pb-0 border-b last:border-0 border-emerald-500/15"
          >
            <BukMultilineText text={step} />
          </div>
        ))}
      </div>

      {item.solutionCodeBlock && (
        <pre className="p-3.5 rounded-xl bg-theme-bg border border-emerald-500/25 text-xs sm:text-sm font-mono text-theme-primary overflow-x-auto leading-relaxed">
          {item.solutionCodeBlock}
        </pre>
      )}

      {item.solutionTable && (
        <div className="pt-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
            Lösungstabelle
          </div>
          <BukTableView headers={item.solutionTable.headers} rows={item.solutionTable.rows} />
        </div>
      )}
    </div>

    {item.commonPitfalls && item.commonPitfalls.length > 0 && (
      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/30 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Klausur-Tipps &amp; typische Fallen (Prof. Hoefer)
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm text-theme-secondary">
          {item.commonPitfalls.map((pitfall, idx) => (
            <li key={idx} className="flex gap-2">
              <span className="text-amber-500 font-bold">•</span>
              <div className="flex-1">
                <LatexTextRenderer text={pitfall} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);
