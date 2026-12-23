import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  List,
  RefreshCw,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { API_BASE } from '../config';
import { BukMultilineText, BukSourceBadge } from './BukProofCardContent';
import { LatexTextRenderer } from './MathRenderer';

type BukTopicId =
  | 'all'
  | 'grundlagen'
  | 'entscheidbarkeit'
  | 'semi_pcp'
  | 'loop_while'
  | 'p_np'
  | 'np_approx';

type SourceFilter = 'all' | 'original' | 'generated';
type CardKindFilter = 'all' | 'definition' | 'proof';

interface TopicOption {
  id: BukTopicId;
  label: string;
  shortLabel: string;
}

interface BukKnowledgeItem {
  id: string;
  topicId: Exclude<BukTopicId, 'all'>;
  topicLabel: string;
  subtopic: string;
  cardKind?: 'definition' | 'proof';
  sourceKind: 'original' | 'generated';
  sourceLabel: string;
  question: string;
  answer: string;
}

interface BukKnowledgePayload {
  type: string;
  flashcard: BukKnowledgeItem;
  availableTopics: TopicOption[];
  deckSize: number;
  originalCount: number;
  generatedCount: number;
  definitionCount?: number;
  proofCount?: number;
  deck?: BukKnowledgeItem[];
}

const DEFAULT_TOPICS: TopicOption[] = [
  { id: 'all', label: 'Alle Themengebiete', shortLabel: 'Alle' },
  { id: 'grundlagen', label: 'TM, RAM & Grundlagen', shortLabel: 'TM & RAM' },
  { id: 'entscheidbarkeit', label: 'Unentscheidbarkeit & Rice', shortLabel: 'Rice & Halt' },
  { id: 'semi_pcp', label: 'Semi-Entscheidbarkeit & PCP', shortLabel: 'Semi & PCP' },
  { id: 'loop_while', label: 'LOOP, WHILE & Ackermann', shortLabel: 'LOOP/WHILE' },
  { id: 'p_np', label: 'P, NP & Cook-Levin', shortLabel: 'P, NP & Cook' },
  { id: 'np_approx', label: 'NP-Vollst., Stark NP, Approx & coNP', shortLabel: 'NPC & Approx' },
];

function shuffleCards<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface BukKnowledgeRunnerProps {
  taskType: string;
  user: { id: string; username: string } | null;
  onSolved: () => void;
  onBackToSelector: () => void;
}

export const BukKnowledgeRunner: React.FC<BukKnowledgeRunnerProps> = ({
  taskType,
  user,
  onSolved,
  onBackToSelector,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<BukTopicId>('all');
  const [kindFilter, setKindFilter] = useState<CardKindFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [topics, setTopics] = useState<TopicOption[]>(DEFAULT_TOPICS);
  const [allCards, setAllCards] = useState<BukKnowledgeItem[]>([]);
  const [queue, setQueue] = useState<BukKnowledgeItem[]>([]);
  const [totalCards, setTotalCards] = useState<number>(0);
  const [originalCount, setOriginalCount] = useState<number>(0);
  const [generatedCount, setGeneratedCount] = useState<number>(0);
  const [definitionCount, setDefinitionCount] = useState<number>(0);
  const [proofCount, setProofCount] = useState<number>(0);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const loadDeck = useCallback(
    async (topic: BukTopicId, kind: CardKindFilter, source: SourceFilter) => {
      try {
        setLoading(true);
        setError(null);
        setFlipped(false);

        const params = new URLSearchParams({ topic, kind, source, deck: '1' });
        const response = await fetch(`${API_BASE}/api/tasks/${taskType}?${params.toString()}`);
        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || 'Wissensfragen konnten nicht geladen werden.');
        }

        const payload: BukKnowledgePayload = await response.json();
        const cards = payload.deck && payload.deck.length > 0 ? payload.deck : [payload.flashcard];
        setTopics(payload.availableTopics || DEFAULT_TOPICS);
        setAllCards(cards);
        setQueue(shuffleCards(cards));
        setTotalCards(cards.length);
        setOriginalCount(payload.originalCount);
        setGeneratedCount(payload.generatedCount);
        setDefinitionCount(payload.definitionCount ?? cards.filter((c) => (c.cardKind ?? 'definition') === 'definition').length);
        setProofCount(payload.proofCount ?? cards.filter((c) => c.cardKind === 'proof').length);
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
    loadDeck(selectedTopic, kindFilter, sourceFilter);
  }, [selectedTopic, kindFilter, sourceFilter, loadDeck]);

  const currentCard = queue[0] ?? null;
  const masteredCount = masteredIds.size;

  const handleSkip = useCallback(() => {
    if (queue.length <= 1) return;
    setFlipped(false);
    setQueue((prev) => [...prev.slice(1), prev[0]]);
  }, [queue.length]);

  const handleJumpToCard = (card: BukKnowledgeItem) => {
    setFlipped(false);
    setShowPicker(false);
    setQueue((prev) => {
      const rest = prev.filter((x) => x.id !== card.id);
      return [card, ...rest];
    });
  };

  const handleRate = useCallback(
    async (known: boolean) => {
      if (!currentCard || submitting) return;
      setSubmitting(true);

      if (known) {
        setMasteredIds((prev) => new Set(prev).add(currentCard.id));
        setQueue((prev) => prev.slice(1));
        setFlipped(false);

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
        setFlipped(false);
      }

      setSubmitting(false);
    },
    [currentCard, submitting, user, taskType, onSolved],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (loading || !currentCard) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.code === 'Space' && !flipped) {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && e.key === '1') {
        e.preventDefault();
        handleRate(false);
      } else if (flipped && e.key === '2') {
        e.preventDefault();
        handleRate(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loading, currentCard, flipped, handleRate]);

  const progressPct = totalCards > 0 ? Math.round((masteredCount / totalCards) * 100) : 0;
  const isProofCard = currentCard?.cardKind === 'proof';

  return (
    <div className="w-full max-w-4xl mx-auto animate-fadeIn">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onBackToSelector}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Übersicht
        </button>

        <span className="px-2.5 py-1 rounded-full bg-theme-card border border-theme-border text-xs text-theme-muted font-medium tabular-nums">
          Gemeistert: <strong className="text-emerald-600 dark:text-emerald-400">{masteredCount}</strong> / {totalCards}
        </span>
      </div>

      {/* Main Card Container */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Header & Topic Filter */}
        <div className="mb-5 pb-4 border-b border-theme-border">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <h2 className="text-base font-bold font-display text-theme-primary">
                BuK Definitionen, Sätze &amp; Standardbeweise
              </h2>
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
                title="Alle Karten dieser Auswahl durchsuchen"
              >
                <List className="w-3.5 h-3.5" />
                Übersicht ({allCards.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setQueue(shuffleCards(allCards));
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-theme-card text-theme-secondary border border-theme-border hover:border-violet-500/40 transition-colors cursor-pointer"
                title="Reihenfolge neu mischen"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Topic Filter */}
          <div className="flex flex-wrap gap-1.5">
            {topics.map((topic) => {
              const active = selectedTopic === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => topic.id !== selectedTopic && setSelectedTopic(topic.id)}
                  title={topic.label}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                      : 'bg-theme-card text-theme-secondary border-theme-border hover:border-violet-500/40'
                  }`}
                >
                  {topic.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Card Kind (Definitionen vs Standardbeweise) + Source Filter */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Alle Typen (${definitionCount + proofCount})` },
                  { id: 'definition', label: `Definitionen & Sätze (${definitionCount})` },
                  { id: 'proof', label: `Standardbeweise (${proofCount})` },
                ] as { id: CardKindFilter; label: string }[]
              ).map((opt) => {
                const active = kindFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => opt.id !== kindFilter && setKindFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer border ${
                      active
                        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40'
                        : 'bg-theme-bg text-theme-muted border-theme-border hover:text-theme-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Alle (${originalCount + generatedCount})` },
                  { id: 'original', label: `Original (${originalCount})` },
                  { id: 'generated', label: `Ergänzt (${generatedCount})` },
                ] as { id: SourceFilter; label: string }[]
              ).map((opt) => {
                const active = sourceFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => opt.id !== sourceFilter && setSourceFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer border ${
                      active
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                        : 'bg-theme-bg text-theme-muted border-theme-border hover:text-theme-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {totalCards > 0 && (
            <div className="mt-3.5">
              <div className="h-1.5 w-full rounded-full bg-theme-card overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Collapsible Card Picker */}
          {showPicker && allCards.length > 0 && (
            <div className="mt-4 p-3 rounded-xl bg-theme-bg border border-theme-border max-h-64 overflow-y-auto space-y-1.5 animate-fadeIn">
              {allCards.map((card, idx) => {
                const isCurrent = currentCard?.id === card.id;
                const isDone = masteredIds.has(card.id);
                const isProof = card.cardKind === 'proof';
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleJumpToCard(card)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-violet-500/10 border-violet-500/40 text-theme-primary font-semibold'
                        : 'bg-theme-card border-theme-border text-theme-secondary hover:border-violet-500/30'
                    }`}
                  >
                    <div className="min-w-0 flex-1 flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                          isProof
                            ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                            : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30'
                        }`}
                      >
                        {isProof ? 'Beweis' : 'Def.'}
                      </span>
                      <span className="truncate">
                        {idx + 1}. <LatexTextRenderer text={card.subtopic} />
                      </span>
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
            <span className="text-xs">Lade Wissensfragen...</span>
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => loadDeck(selectedTopic, kindFilter, sourceFilter)}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              Erneut versuchen
            </button>
          </div>
        ) : !currentCard ? (
          <div className="py-12 text-center space-y-4 animate-fadeIn">
            <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-theme-primary">
                Alle {totalCards} Wissensfragen gemeistert!
              </h3>
              <p className="text-xs text-theme-muted mt-1">
                Du hast alle Definitionen, Sätze und Standardbeweise dieser Auswahl durchgearbeitet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadDeck(selectedTopic, kindFilter, sourceFilter)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Neue Runde starten
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <BukSourceBadge
                  sourceKind={currentCard.sourceKind}
                  sourceLabel={currentCard.sourceLabel}
                />
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    isProofCard
                      ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                      : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30'
                  }`}
                >
                  {isProofCard ? 'Standardbeweis' : 'Definition / Satz'}
                </span>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-theme-bg text-theme-muted border border-theme-border">
                  <LatexTextRenderer text={currentCard.subtopic} />
                </span>
              </div>
              <span className="text-[11px] text-theme-muted tabular-nums">
                Noch {queue.length} offen
              </span>
            </div>

            {/* Question */}
            <div className="p-5 rounded-xl bg-theme-card border border-theme-border">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-theme-muted mb-2">
                {isProofCard ? 'Standardbeweis (Vorlesung / Klausurtyp A)' : 'Wissensfrage / Definition'}
              </div>
              <BukMultilineText
                text={currentCard.question}
                className="text-base sm:text-lg font-medium text-theme-primary leading-relaxed"
              />
            </div>

            {/* Answer */}
            {flipped ? (
              <div className="p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/30 animate-fadeIn">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                  Musterantwort (Prof. Hoefer)
                </div>
                <BukMultilineText
                  text={currentCard.answer}
                  className="text-sm sm:text-base text-theme-primary leading-relaxed"
                />
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  <Eye className="w-4 h-4" />
                  Musterantwort aufdecken
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-theme-card hover:bg-theme-bg border border-theme-border text-theme-secondary text-sm font-medium transition-colors cursor-pointer"
                >
                  Überspringen
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {flipped && (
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
                  Gewusst (2)
                </button>
              </div>
            )}

            <p className="text-[11px] text-theme-muted text-center">
              Tastatur: <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">Leertaste</kbd> Aufdecken ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">1</kbd> Nochmal üben ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">2</kbd> Gewusst
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BukKnowledgeRunner;
