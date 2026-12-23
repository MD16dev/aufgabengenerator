import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
  List,
  RefreshCw,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { API_BASE } from '../config';
import type { BukProofItemJSON } from '../types';
import {
  BukProofHints,
  BukProofSolution,
  BukProofStatement,
  BukSourceBadge,
} from './BukProofCardContent';
import { LatexTextRenderer } from './MathRenderer';

type SourceFilter = 'all' | 'original' | 'generated';

interface BukProofCollectionMeta {
  typeId: string;
  title: string;
  shortTitle: string;
  description: string;
  wikiSlug: string;
}

interface BukProofPayload {
  type: string;
  proofTask: BukProofItemJSON;
  collectionMeta: BukProofCollectionMeta;
  collectionSize: number;
  originalCount: number;
  generatedCount: number;
  collection?: BukProofItemJSON[];
}

function shuffleItems<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface BukProofRunnerProps {
  taskType: string;
  user: { id: string; username: string } | null;
  onSolved: () => void;
  onBackToSelector: () => void;
  onOpenWiki?: (slug: string) => void;
}

export const BukProofRunner: React.FC<BukProofRunnerProps> = ({
  taskType,
  user,
  onSolved,
  onBackToSelector,
  onOpenWiki,
}) => {
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [meta, setMeta] = useState<BukProofCollectionMeta | null>(null);
  const [allItems, setAllItems] = useState<BukProofItemJSON[]>([]);
  const [queue, setQueue] = useState<BukProofItemJSON[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [originalCount, setOriginalCount] = useState<number>(0);
  const [generatedCount, setGeneratedCount] = useState<number>(0);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [tableValues, setTableValues] = useState<Record<string, string>>({});
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const resetCardState = () => {
    setRevealedHints(0);
    setShowSolution(false);
    setTableValues({});
  };

  const loadCollection = useCallback(
    async (filter: SourceFilter) => {
      try {
        setLoading(true);
        setError(null);
        resetCardState();

        const params = new URLSearchParams({ source: filter, collection: '1' });
        const response = await fetch(`${API_BASE}/api/tasks/${taskType}?${params.toString()}`);
        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || 'Beweissammlung konnte nicht geladen werden.');
        }

        const payload: BukProofPayload = await response.json();
        const items =
          payload.collection && payload.collection.length > 0
            ? payload.collection
            : [payload.proofTask];

        setMeta(payload.collectionMeta);
        setAllItems(items);
        setQueue(shuffleItems(items));
        setTotalCount(items.length);
        setOriginalCount(payload.originalCount);
        setGeneratedCount(payload.generatedCount);
        setMasteredIds(new Set());
      } catch (err: any) {
        setError(err.message || 'Verbindung zum Server fehlgeschlagen.');
      } finally {
        setLoading(false);
      }
    },
    [taskType],
  );

  useEffect(() => {
    loadCollection(sourceFilter);
  }, [sourceFilter, loadCollection]);

  const currentItem = queue[0] ?? null;

  const handleSkip = useCallback(() => {
    if (queue.length <= 1) return;
    resetCardState();
    setQueue((prev) => [...prev.slice(1), prev[0]]);
  }, [queue.length]);

  const handleJumpToItem = (item: BukProofItemJSON) => {
    resetCardState();
    setShowPicker(false);
    setQueue((prev) => {
      const rest = prev.filter((x) => x.id !== item.id);
      return [item, ...rest];
    });
  };

  const handleRate = useCallback(
    async (solved: boolean) => {
      if (!currentItem || submitting) return;
      setSubmitting(true);

      if (solved) {
        setMasteredIds((prev) => new Set(prev).add(currentItem.id));
        setQueue((prev) => prev.slice(1));
        resetCardState();

        const token = localStorage.getItem('auth_token');
        if (user && token) {
          try {
            const response = await fetch(`${API_BASE}/api/tasks/solve`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ taskTypeId: taskType, outcome: 'solved' }),
            });
            if (response.ok) onSolved();
          } catch (err) {
            console.error('Fehler beim Speichern:', err);
          }
        } else {
          const saved = parseInt(localStorage.getItem('aufgabengenerator_score') || '0', 10);
          localStorage.setItem('aufgabengenerator_score', String(saved + 1));
          onSolved();
        }
      } else {
        setQueue((prev) => {
          if (prev.length <= 1) return prev;
          const [first, ...rest] = prev;
          const insertAt = Math.min(rest.length, 3);
          return [...rest.slice(0, insertAt), first, ...rest.slice(insertAt)];
        });
        resetCardState();
      }

      setSubmitting(false);
    },
    [currentItem, submitting, user, taskType, onSolved],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (loading || !currentItem) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.code === 'Space' && !showSolution) {
        e.preventDefault();
        setShowSolution(true);
      } else if ((e.key === 'h' || e.key === 'H') && !showSolution && revealedHints < currentItem.hints.length) {
        e.preventDefault();
        setRevealedHints((c) => c + 1);
      } else if (showSolution && e.key === '1') {
        e.preventDefault();
        handleRate(false);
      } else if (showSolution && e.key === '2') {
        e.preventDefault();
        handleRate(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loading, currentItem, showSolution, revealedHints, handleRate]);

  const masteredCount = masteredIds.size;
  const progressPct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  return (
    <div className="w-full max-w-4xl mx-auto animate-fadeIn">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onBackToSelector}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Übersicht
        </button>

        <div className="flex items-center gap-2 text-xs text-theme-muted">
          {meta?.wikiSlug && onOpenWiki && (
            <button
              type="button"
              onClick={() => onOpenWiki(meta.wikiSlug)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-theme-card hover:border-violet-500/40 border border-theme-border text-theme-secondary hover:text-theme-primary font-medium transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-violet-500" />
              Wiki-Artikel
            </button>
          )}
          <span className="px-2.5 py-1 rounded-full bg-theme-card border border-theme-border font-medium tabular-nums">
            Gemeistert: <strong className="text-emerald-600 dark:text-emerald-400">{masteredCount}</strong> / {totalCount}
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Collection Header + Source Filter */}
        <div className="mb-5 pb-4 border-b border-theme-border">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-theme-primary">
                {meta?.title || 'BuK Beweisaufgabensammlung'}
              </h2>
              {meta?.description && (
                <div className="text-xs text-theme-muted mt-1">
                  <LatexTextRenderer text={meta.description} />
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPicker((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  showPicker
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-theme-card text-theme-secondary border-theme-border hover:border-violet-500/40'
                }`}
                title="Alle Aufgaben dieser Sammlung durchsuchen"
              >
                <List className="w-3.5 h-3.5" />
                Übersicht ({allItems.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCardState();
                  setQueue(shuffleItems(allItems));
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-theme-card text-theme-secondary border border-theme-border hover:border-violet-500/40 transition-colors cursor-pointer"
                title="Reihenfolge neu mischen"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Source Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            {(
              [
                { id: 'all', label: `Alle (${originalCount + generatedCount})` },
                { id: 'original', label: `Originalaufgaben (${originalCount})` },
                { id: 'generated', label: `Neu generiert (${generatedCount})` },
              ] as { id: SourceFilter; label: string }[]
            ).map((opt) => {
              const active = sourceFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => opt.id !== sourceFilter && setSourceFilter(opt.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                      : 'bg-theme-card text-theme-secondary border-theme-border hover:border-violet-500/40'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Progress Bar */}
          {totalCount > 0 && (
            <div className="mt-3.5">
              <div className="h-1.5 w-full rounded-full bg-theme-card overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Collapsible Task Picker */}
          {showPicker && allItems.length > 0 && (
            <div className="mt-4 p-3 rounded-xl bg-theme-bg border border-theme-border max-h-60 overflow-y-auto space-y-1.5 animate-fadeIn">
              {allItems.map((it, idx) => {
                const isCurrent = currentItem?.id === it.id;
                const isDone = masteredIds.has(it.id);
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => handleJumpToItem(it)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-violet-500/10 border-violet-500/40 text-theme-primary font-semibold'
                        : 'bg-theme-card border-theme-border text-theme-secondary hover:border-violet-500/30'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate">
                        {idx + 1}. <LatexTextRenderer text={it.title} />
                      </div>
                      <div className="mt-1">
                        <BukSourceBadge sourceKind={it.sourceKind} sourceLabel={it.sourceLabel} />
                      </div>
                    </div>
                    {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Body */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-theme-muted">
            <RefreshCw className="w-6 h-6 animate-spin text-violet-500" />
            <span className="text-xs">Lade Beweisaufgabensammlung...</span>
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => loadCollection(sourceFilter)}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              Erneut versuchen
            </button>
          </div>
        ) : !currentItem ? (
          <div className="py-12 text-center space-y-4 animate-fadeIn">
            <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-theme-primary">
                Alle {totalCount} Beweise dieser Sammlung gemeistert!
              </h3>
              <p className="text-xs text-theme-muted mt-1">
                Starte eine neue gemischte Runde oder wechsle den Quellen-Filter.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadCollection(sourceFilter)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Neue Runde starten
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-[11px] text-theme-muted">
              <span>Beweise die Aufgabe auf Papier oder im Kopf und vergleiche dann mit der Musterlösung.</span>
              <span className="tabular-nums shrink-0 ml-2">Noch {queue.length} offen</span>
            </div>

            <BukProofStatement
              item={currentItem}
              tableValues={tableValues}
              onTableChange={(key, val) =>
                setTableValues((prev) => ({ ...prev, [key]: val }))
              }
              onTableReset={() => setTableValues({})}
            />

            {/* Revealed Progressive Hints */}
            <BukProofHints hints={currentItem.hints} revealedCount={revealedHints} />

            {/* Action Buttons before revealing solution */}
            {!showSolution ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSolution(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  <Eye className="w-4 h-4" />
                  Musterlösung vergleichen
                </button>

                {revealedHints < currentItem.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((c) => c + 1)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/25 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4" />
                    Hinweis ({revealedHints + 1}/{currentItem.hints.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-theme-card hover:bg-theme-bg border border-theme-border text-theme-secondary text-sm font-medium transition-colors cursor-pointer"
                >
                  Nächste
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <BukProofSolution item={currentItem} />

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleRate(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Nochmal üben (1)
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleRate(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Konnte ich lösen (2)
                  </button>
                </div>
              </>
            )}

            <p className="text-[11px] text-theme-muted text-center">
              Tastatur: <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">H</kbd> Hinweis ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">Leertaste</kbd> Musterlösung ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">1</kbd> Nochmal üben ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">2</kbd> Gelöst
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BukProofRunner;
