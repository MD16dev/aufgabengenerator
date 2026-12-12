import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Compass,
  BookOpen,
  HelpCircle,
  Trophy,
  Clock,
  Calculator,
  Sparkles,
  Swords,
  FileText,
  Palette,
} from 'lucide-react';

type TourTab = 'home' | 'tasks' | 'leaderboard' | 'profile' | 'admin' | 'duels' | 'exam';

interface OnboardingTourProps {
  onClose: () => void;
  /** Called when a step wants to navigate to a specific tab / task. */
  onNavigate?: (target: { tab: TourTab; taskId?: string | null }) => void;
  /** Initial step index (restored from the URL). */
  initialStep?: number;
  /** Called whenever the current step changes (to sync the URL). */
  onStepChange?: (step: number) => void;
}

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  /** DOM id of the element to highlight. Empty string = centered welcome step. */
  targetId: string;
  /** Where to navigate before showing this step (so the target exists). */
  navigateTo?: { tab: TourTab; taskId?: string | null };
}

interface BubbleCoords {
  top: number;
  left: number;
  position: 'bottom' | 'top' | 'center';
}

interface SpotlightCoords {
  top: number;
  left: number;
  width: number;
  height: number;
  opacity: number;
}

const BUBBLE_WIDTH = 390;
const BUBBLE_EST_HEIGHT = 270;
const MARGIN = 16;

const STEPS: TourStep[] = [
  {
    title: 'Willkommen beim AufgabenGenerator',
    description:
      'Lerne effizienter für deine Klausuren: 67 dynamische Aufgabentypen für Lineare Algebra, DSAL und Betriebssysteme – inklusive Rechenweg, Prüfungsmodus und Live-Duellen.',
    icon: <Compass className="w-6 h-6 text-violet-600 dark:text-violet-400" />,
    targetId: '',
  },
  {
    title: 'Module, Suche & Kategorien',
    description:
      'Wähle dein Fach, filtere nach Themen-Kategorien oder suche direkt nach einem Aufgabentyp. Über „Zufällige Aufgabe“ startest du sofort eine gemischte Übung.',
    icon: <BookOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
    targetId: 'module-selector-dashboard',
    navigateTo: { tab: 'tasks', taskId: null },
  },
  {
    title: 'Aufgaben lösen & sofort prüfen',
    description:
      'Jede Aufgabe wird beim Laden frisch generiert. Gib dein Ergebnis ein und drücke Enter – die Prüfung akzeptiert auch äquivalente Zahlen/Brüche wie 1/2 und 0,5.',
    icon: <Calculator className="w-6 h-6 text-violet-600 dark:text-violet-400" />,
    targetId: 'determinant-task-solver',
    navigateTo: { tab: 'tasks', taskId: 'lin_alg_det' },
  },
  {
    title: 'Rechenweg anzeigen',
    description:
      'Kommst du nicht weiter, zeigt „Rechenweg anzeigen“ die komplette Musterlösung in LaTeX. Die Aufgabe wird dann nicht für die Rangliste gewertet – starte einfach die nächste.',
    icon: <HelpCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />,
    targetId: 'show-solution-btn',
    navigateTo: { tab: 'tasks', taskId: 'lin_alg_det' },
  },
  {
    title: 'Prüfungsmodus (Probeklausuren)',
    description:
      'Simuliere realistische Klausuren mit wählbarem Zeitbudget (20–180 Min.), automatischer Auswertung, deutschem Notenschlüssel (1.0–5.0) und Druck-/PDF-Export.',
    icon: <FileText className="w-6 h-6 text-sky-600 dark:text-sky-400" />,
    targetId: 'exam-page-root',
    navigateTo: { tab: 'exam', taskId: null },
  },
  {
    title: 'Echtzeit 1v1-Duelle',
    description:
      'Tritt live gegen Kommilitonen an: Beide erhalten dieselbe Aufgabe. Wer das Ziel zuerst erreicht, gewinnt und verbessert sein globales & fachspezifisches Elo-Rating.',
    icon: <Swords className="w-6 h-6 text-amber-600 dark:text-amber-400" />,
    targetId: 'duel-lobby-root',
    navigateTo: { tab: 'duels', taskId: null },
  },
  {
    title: 'Bestenliste & Elo-Ranking',
    description:
      'Vergleiche dich gesamt, pro Modul, pro Aufgabentyp oder im Duell-Elo-Ranking mit deinen Kommilitonen.',
    icon: <Trophy className="w-6 h-6 text-violet-600 dark:text-violet-400" />,
    targetId: 'leaderboard-ranking-panel',
    navigateTo: { tab: 'leaderboard', taskId: null },
  },
  {
    title: 'Account, Streak & Prüfungs-Historie',
    description:
      'Melde dich an, um deine gelösten Aufgaben, deine Lern-Streak, die 12-Wochen-Heatmap und deine bisherigen Probeklausuren im Profil dauerhaft zu speichern.',
    icon: <Sparkles className="w-6 h-6 text-violet-600 dark:text-violet-400" />,
    targetId: 'login-btn',
    navigateTo: { tab: 'home', taskId: null },
  },
  {
    title: 'Pomodoro-Fokus-Timer',
    description:
      'Stelle Fokus- und Pausenzeiten flexibel ein. Das schwebende Widget unten rechts läuft auf jeder Seite mit und erinnert dich mit einem dezenten Signalton.',
    icon: <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
    targetId: 'home-pomodoro-panel',
    navigateTo: { tab: 'home', taskId: null },
  },
  {
    title: 'Themes & Feedback',
    description:
      'Wähle dein Lieblings-Theme (Dark, Light, Plants, Coffee oder Ocean). Direkt daneben kannst du jederzeit Bugs/Feedback melden oder diese Tour erneut starten.',
    icon: <Palette className="w-6 h-6 text-violet-600 dark:text-violet-400" />,
    targetId: 'theme-toggle-btn',
    navigateTo: { tab: 'home', taskId: null },
  },
];

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  onClose,
  onNavigate,
  initialStep = 0,
  onStepChange,
}) => {
  const safeInitial = Math.max(0, Math.min(STEPS.length - 1, initialStep));
  const [currentStep, setCurrentStep] = useState<number>(safeInitial);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const scrolledForStepRef = useRef<number>(-1);

  const [coords, setCoords] = useState<BubbleCoords>(() => ({
    top: Math.max(MARGIN, window.innerHeight / 2 - BUBBLE_EST_HEIGHT / 2),
    left: Math.max(MARGIN, window.innerWidth / 2 - BUBBLE_WIDTH / 2),
    position: 'center',
  }));

  const [spotlightCoords, setSpotlightCoords] = useState<SpotlightCoords>({
    top: window.innerHeight / 2,
    left: window.innerWidth / 2,
    width: 0,
    height: 0,
    opacity: 0,
  });

  const handleComplete = useCallback(() => {
    localStorage.setItem('aufgabengenerator_onboarding_completed', 'true');
    onClose();
  }, [onClose]);

  const handleNext = useCallback(() => {
    setCurrentStep((prev) => {
      if (prev < STEPS.length - 1) {
        const next = prev + 1;
        onStepChange?.(next);
        return next;
      }
      handleComplete();
      return prev;
    });
  }, [handleComplete, onStepChange]);

  const handleBack = useCallback(() => {
    setCurrentStep((prev) => {
      if (prev > 0) {
        const next = prev - 1;
        onStepChange?.(next);
        return next;
      }
      return prev;
    });
  }, [onStepChange]);

  // Keyboard navigation: Escape closes, ArrowRight/ArrowLeft navigates
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleComplete();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handleBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleComplete, handleNext, handleBack]);

  // Navigate to the step's target page when currentStep changes
  useEffect(() => {
    scrolledForStepRef.current = -1;
    const step = STEPS[currentStep];
    if (step?.navigateTo && onNavigate) {
      onNavigate(step.navigateTo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const measureAndPosition = useCallback(
    (allowScroll: boolean) => {
      const step = STEPS[currentStep];
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bw = Math.min(BUBBLE_WIDTH, vw - MARGIN * 2);
      const bh = bubbleRef.current?.offsetHeight || BUBBLE_EST_HEIGHT;

      const centerFallback = () => {
        setCoords({
          top: Math.max(MARGIN, (vh - bh) / 2),
          left: Math.max(MARGIN, (vw - bw) / 2),
          position: 'center',
        });
        setSpotlightCoords({
          top: vh / 2,
          left: vw / 2,
          width: 0,
          height: 0,
          opacity: 0,
        });
      };

      if (!step || !step.targetId) {
        centerFallback();
        return true;
      }

      const target = document.getElementById(step.targetId);
      if (!target) {
        centerFallback();
        return false;
      }

      let rect = target.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        centerFallback();
        return false;
      }

      // Scroll once per step if the element is off-screen
      if (allowScroll && scrolledForStepRef.current !== currentStep) {
        scrolledForStepRef.current = currentStep;
        const isOutOfView = rect.top < 72 || rect.bottom > vh - 40;
        if (isOutOfView) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          rect = target.getBoundingClientRect();
        }
      }

      // Clamp spotlight to visible viewport so huge containers never clip off-screen
      const spotTop = Math.max(8, rect.top - 4);
      const spotLeft = Math.max(8, rect.left - 4);
      const spotBottom = Math.min(vh - 8, rect.bottom + 4);
      const spotRight = Math.min(vw - 8, rect.right + 4);
      const spotW = Math.max(0, spotRight - spotLeft);
      const spotH = Math.max(0, spotBottom - spotTop);

      setSpotlightCoords({
        top: spotTop,
        left: spotLeft,
        width: spotW,
        height: spotH,
        opacity: spotW > 0 && spotH > 0 ? 1 : 0,
      });

      // Place bubble below, above, or centered inside viewport if target fills the screen
      const spaceBelow = vh - spotBottom - MARGIN;
      const spaceAbove = spotTop - MARGIN;
      let bubbleTop: number;
      let position: 'bottom' | 'top' | 'center' = 'bottom';

      if (spaceBelow >= bh + 12) {
        bubbleTop = spotBottom + 14;
        position = 'bottom';
      } else if (spaceAbove >= bh + 12) {
        bubbleTop = spotTop - bh - 14;
        position = 'top';
      } else {
        // Large container: dock nicely at bottom-center of viewport
        bubbleTop = Math.max(MARGIN, vh - bh - 24);
        position = 'center';
      }

      const idealLeft = spotLeft + spotW / 2 - bw / 2;
      const bubbleLeft = Math.max(MARGIN, Math.min(vw - bw - MARGIN, idealLeft));

      setCoords({ top: bubbleTop, left: bubbleLeft, position });
      return true;
    },
    [currentStep],
  );

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 20;

    // Poll briefly until async/lazy-loaded targets mount
    const interval = window.setInterval(() => {
      attempts += 1;
      const found = measureAndPosition(true);
      if (found || attempts >= maxAttempts) {
        window.clearInterval(interval);
        // Re-measure once after smooth scroll settles
        window.setTimeout(() => measureAndPosition(false), 380);
      }
    }, 80);

    const onViewportChange = () => measureAndPosition(false);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [currentStep, measureAndPosition]);

  const step = STEPS[currentStep] || STEPS[0];

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Dim overlay with viewport-fixed spotlight hole */}
      <div
        className="onboarding-spotlight"
        style={{
          top: `${spotlightCoords.top}px`,
          left: `${spotlightCoords.left}px`,
          width: `${spotlightCoords.width}px`,
          height: `${spotlightCoords.height}px`,
          opacity: spotlightCoords.opacity,
        }}
      />

      {/* Full-screen dim backdrop when no target is highlighted (welcome / fallback) */}
      {spotlightCoords.opacity === 0 && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto transition-opacity duration-300 animate-fadeIn" />
      )}

      {/* Floating Tour Dialog */}
      <div
        ref={bubbleRef}
        role="dialog"
        aria-modal="true"
        aria-label={step.title}
        style={{
          position: 'fixed',
          top: `${coords.top}px`,
          left: `${coords.left}px`,
          width: `${BUBBLE_WIDTH}px`,
          maxWidth: `calc(100vw - ${MARGIN * 2}px)`,
          transition: 'top 0.35s cubic-bezier(0.25, 1, 0.5, 1), left 0.35s cubic-bezier(0.25, 1, 0.5, 1)',
        }}
        className="p-6 rounded-2xl glass-panel pointer-events-auto z-50"
        id="onboarding-tour-bubble"
      >
        <button
          type="button"
          onClick={handleComplete}
          className="absolute top-4 right-4 p-1.5 text-theme-muted hover:text-theme-primary hover:bg-theme-card rounded-lg transition-colors cursor-pointer"
          title="Tour beenden (Esc)"
          aria-label="Tour beenden"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-3.5 pr-6">
          <div className="p-2.5 bg-violet-500/10 rounded-xl border border-violet-500/20 shrink-0">
            {step.icon}
          </div>
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-theme-muted">
              Schritt {currentStep + 1} von {STEPS.length}
            </span>
            <h2 className="text-base font-bold font-display text-theme-primary leading-snug">
              {step.title}
            </h2>
          </div>
        </div>

        <p className="text-theme-muted text-xs sm:text-sm leading-relaxed mb-5">
          {step.description}
        </p>

        <div className="flex items-center justify-between pt-3.5 border-t border-theme-border">
          <div className="flex gap-1">
            {STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Zu Schritt ${idx + 1}`}
                onClick={() => {
                  setCurrentStep(idx);
                  onStepChange?.(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === currentStep
                    ? 'bg-violet-600 dark:bg-violet-400 w-4'
                    : 'bg-theme-border hover:bg-theme-muted w-1.5'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-1.5">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-3 py-1.5 surface-card text-theme-secondary hover:text-theme-primary font-semibold rounded-lg text-xs cursor-pointer flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Zurück
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-lg text-xs transition-colors shadow-sm flex items-center gap-1 cursor-pointer"
            >
              {currentStep === STEPS.length - 1 ? (
                <>
                  Fertig <Check className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Weiter <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTour;
