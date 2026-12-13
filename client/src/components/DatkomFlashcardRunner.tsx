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

interface FlashcardPayload {
  type: string;
  flashcard: {
    id: string;
    layer: Exclude<DatkomLayerId, 'all'>;
    layerLabel: string;
    topic: string;
    question: string;
    answer: string;
  };
  availableLayers: LayerOption[];
  deckSize: number;
}

const DEFAULT_LAYERS: LayerOption[] = [
  { id: 'all', label: 'Alle Schichten', shortLabel: 'Alle' },
  { id: 'intro', label: 'Einführung & Grundlagen', shortLabel: 'Einführung' },
  { id: 'l1', label: 'Schicht 1: Bitübertragung', shortLabel: 'Schicht 1' },
  { id: 'l2', label: 'Schicht 2: Sicherung', shortLabel: 'Schicht 2' },
  { id: 'l3', label: 'Schicht 3: Vermittlung', shortLabel: 'Schicht 3' },
  { id: 'l4', label: 'Schicht 4: Transport (ohne Staukontrolle)', shortLabel: 'Schicht 4' },
];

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
  const [data, setData] = useState<FlashcardPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [knownCount, setKnownCount] = useState<number>(0);
  const [reviewedCount, setReviewedCount] = useState<number>(0);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchCard = useCallback(
    async (layer: DatkomLayerId, excludeId?: string) => {
      try {
        setLoading(true);
        setError(null);
        setFlipped(false);

        const params = new URLSearchParams({ layer });
        if (excludeId) params.set('exclude', excludeId);

        const response = await fetch(`${API_BASE}/api/tasks/${taskType}?${params.toString()}`);
        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || 'Karteikarte konnte nicht geladen werden.');
        }

        const payload: FlashcardPayload = await response.json();
        setData(payload);
      } catch (err: any) {
        setError(err.message || 'Verbindung zum Server fehlgeschlagen.');
      } finally {
        setLoading(false);
      }
    },
    [taskType],
  );

  useEffect(() => {
    fetchCard(selectedLayer);
  }, [selectedLayer, fetchCard]);

  const handleLayerChange = (layer: DatkomLayerId) => {
    if (layer === selectedLayer) return;
    setSelectedLayer(layer);
  };

  const handleRate = async (known: boolean) => {
    if (!data || submitting) return;
    setSubmitting(true);
    setReviewedCount((c) => c + 1);

    if (known) {
      setKnownCount((c) => c + 1);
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
    }

    setSubmitting(false);
    fetchCard(selectedLayer, data.flashcard.id);
  };

  const layers = data?.availableLayers || DEFAULT_LAYERS;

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
            Gewusst: <strong className="text-emerald-600 dark:text-emerald-400">{knownCount}</strong> / {reviewedCount}
          </span>
          {data && (
            <span className="px-2.5 py-1 rounded-full bg-theme-card border border-theme-border font-medium tabular-nums">
              {data.deckSize} Karten
            </span>
          )}
        </div>
      </div>

      {/* Main Card Container */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Header & Layer Filter */}
        <div className="mb-6 pb-4 border-b border-theme-border">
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
                  onClick={() => handleLayerChange(layer.id)}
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
          <p className="text-[11px] text-theme-muted mt-2">
            Stoffumfang: Einführung bis Schicht 4 (Transportschicht ohne TCP Congestion Control).
          </p>
        </div>

        {/* Loading / Error / Card Body */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-theme-muted">
            <RefreshCw className="w-6 h-6 animate-spin text-violet-500" />
            <span className="text-xs">Lade Karteikarte...</span>
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => fetchCard(selectedLayer)}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              Erneut versuchen
            </button>
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Card Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/25">
                {data.flashcard.layerLabel}
              </span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-theme-bg text-theme-muted border border-theme-border">
                {data.flashcard.topic}
              </span>
            </div>

            {/* Question Side */}
            <div className="p-5 rounded-xl bg-theme-card border border-theme-border">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-theme-muted mb-2">
                Frage
              </div>
              <div className="text-base sm:text-lg font-medium text-theme-primary leading-relaxed">
                <LatexTextRenderer text={data.flashcard.question} />
              </div>
            </div>

            {/* Answer Side */}
            {flipped ? (
              <div className="p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/30 animate-fadeIn">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                  Antwort
                </div>
                <div className="text-sm sm:text-base text-theme-primary leading-relaxed">
                  <LatexTextRenderer text={data.flashcard.answer} />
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
                  onClick={() => fetchCard(selectedLayer, data.flashcard.id)}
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
                  onClick={() => handleRate(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Gewusst (+1 Punkt)
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleRate(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  Nochmals üben (Nächste)
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default DatkomFlashcardRunner;
