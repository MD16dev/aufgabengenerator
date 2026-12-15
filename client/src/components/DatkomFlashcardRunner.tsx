import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Layers,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { API_BASE } from '../config';
import { LatexTextRenderer } from './MathRenderer';

type DatkomLayerId = 'all' | 'intro' | 'l1' | 'l2' | 'l3' | 'l4';

interface LayerOption {
  id: DatkomLayerId;
  label: string;
  shortLabel: string;
}

interface FlashcardItem {
  id: string;
  layer: Exclude<DatkomLayerId, 'all'>;
  layerLabel: string;
  topic: string;
  question: string;
  answer: string;
}

interface FlashcardPayload {
  type: string;
  flashcard: FlashcardItem;
  availableLayers: LayerOption[];
  deckSize: number;
  deck?: FlashcardItem[];
}

const DEFAULT_LAYERS: LayerOption[] = [
  { id: 'all', label: 'Alle Schichten', shortLabel: 'Alle' },
  { id: 'intro', label: 'Einführung & Grundlagen', shortLabel: 'Einführung' },
  { id: 'l1', label: 'Schicht 1: Bitübertragung', shortLabel: 'Schicht 1' },
  { id: 'l2', label: 'Schicht 2: Sicherung', shortLabel: 'Schicht 2' },
  { id: 'l3', label: 'Schicht 3: Vermittlung', shortLabel: 'Schicht 3' },
  { id: 'l4', label: 'Schicht 4: Transport (ohne Staukontrolle)', shortLabel: 'Schicht 4' },
];

function shuffleCards<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface DatkomFlashcardRunnerProps {
  taskType: string;
  user: { id: string; username: string } | null;
  onSolved: () => void;
  onBackToSelector: () => void;
}

export const DatkomFlashcardRunner: React.FC<DatkomFlashcardRunnerProps> = ({
  taskType,
  user,
  onSolved,
  onBackToSelector,
}) => {
  const [selectedLayer, setSelectedLayer] = useState<DatkomLayerId>('all');
  const [layers, setLayers] = useState<LayerOption[]>(DEFAULT_LAYERS);
  const [queue, setQueue] = useState<FlashcardItem[]>([]);
  const [totalCards, setTotalCards] = useState<number>(0);
  const [masteredCount, setMasteredCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const loadDeck = useCallback(
    async (layer: DatkomLayerId) => {
      try {
        setLoading(true);
        setError(null);
        setFlipped(false);

        const params = new URLSearchParams({ layer, deck: '1' });
        const response = await fetch(`${API_BASE}/api/tasks/${taskType}?${params.toString()}`);
        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || 'Karteikarten konnten nicht geladen werden.');
        }

        const payload: FlashcardPayload = await response.json();
        const cards = payload.deck && payload.deck.length > 0 ? payload.deck : [payload.flashcard];
        setLayers(payload.availableLayers || DEFAULT_LAYERS);
        setQueue(shuffleCards(cards));
        setTotalCards(cards.length);
        setMasteredCount(0);
      } catch (err: any) {
        setError(err.message || 'Verbindung zum Server fehlgeschlagen.');
      } finally {
        setLoading(false);
      }
    },
    [taskType],
  );

  useEffect(() => {
    loadDeck(selectedLayer);
  }, [selectedLayer, loadDeck]);

  const currentCard = queue[0] ?? null;

  const handleSkip = useCallback(() => {
    if (queue.length <= 1) return;
    setFlipped(false);
    setQueue((prev) => [...prev.slice(1), prev[0]]);
  }, [queue.length]);

  const handleRate = useCallback(
    async (known: boolean) => {
      if (!currentCard || submitting) return;
      setSubmitting(true);

      if (known) {
        setMasteredCount((c) => c + 1);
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
        // Re-insert card 3–4 positions later in the queue for active recall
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

  // Keyboard shortcuts: Space to reveal, 1 = Nochmals üben, 2 = Gewusst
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

  return (
    <div className="w-full max-w-2xl mx-auto animate-fadeIn">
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

        <div className="flex items-center gap-2 text-xs text-theme-muted">
          <span className="px-2.5 py-1 rounded-full bg-theme-card border border-theme-border font-medium tabular-nums">
            Gemeistert: <strong className="text-emerald-600 dark:text-emerald-400">{masteredCount}</strong> / {totalCards}
          </span>
        </div>
      </div>

      {/* Main Card Container */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Header & Layer Filter */}
        <div className="mb-5 pb-4 border-b border-theme-border">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <h2 className="text-base font-bold font-display text-theme-primary">
              DatKom Karteikarten — Schicht wählen
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {layers.map((layer) => {
              const active = selectedLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => layer.id !== selectedLayer && setSelectedLayer(layer.id)}
                  title={layer.label}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                      : 'bg-theme-card text-theme-secondary border-theme-border hover:border-violet-500/40'
                  }`}
                >
                  {layer.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Session Progress Bar */}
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
        </div>

        {/* Loading / Error / Completion / Card Body */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-theme-muted">
            <RefreshCw className="w-6 h-6 animate-spin text-violet-500" />
            <span className="text-xs">Lade Karteikarten...</span>
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => loadDeck(selectedLayer)}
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
                Alle {totalCards} Karten gemeistert!
              </h3>
              <p className="text-xs text-theme-muted mt-1">
                Du hast alle Karten dieser Auswahl erfolgreich durchgearbeitet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadDeck(selectedLayer)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Neue Runde starten
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Card Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/25">
                  {currentCard.layerLabel}
                </span>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-theme-bg text-theme-muted border border-theme-border">
                  {currentCard.topic}
                </span>
              </div>
              <span className="text-[11px] text-theme-muted tabular-nums">
                Noch {queue.length} offen
              </span>
            </div>

            {/* Question Side */}
            <div className="p-5 rounded-xl bg-theme-card border border-theme-border">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-theme-muted mb-2">
                Frage
              </div>
              <div className="text-base sm:text-lg font-medium text-theme-primary leading-relaxed">
                <LatexTextRenderer text={currentCard.question} />
              </div>
            </div>

            {/* Answer Side */}
            {flipped ? (
              <div className="p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/30 animate-fadeIn">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                  Antwort
                </div>
                <div className="text-sm sm:text-base text-theme-primary leading-relaxed">
                  <LatexTextRenderer text={currentCard.answer} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  <Eye className="w-4 h-4" />
                  Antwort aufdecken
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

            {/* Self-Assessment Buttons */}
            {flipped && (
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleRate(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  Nochmals üben (1)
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
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">1</kbd> Nochmals üben ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-theme-border font-mono">2</kbd> Gewusst
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatkomFlashcardRunner;
