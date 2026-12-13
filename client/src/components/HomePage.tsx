import { Clock, Compass, BookOpen, Trophy, ArrowUpRight, Play, Pause, RotateCcw, Swords, FileText, Sparkles } from 'lucide-react';
import { usePomodoro } from '../hooks/usePomodoro';
import type { UserProfile } from '../types';

const formatTime = (mins: number, secs: number) =>
  `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

type TabType = 'home' | 'tasks' | 'leaderboard' | 'profile' | 'admin' | 'duels' | 'exam';

interface HomePageProps {
  user: UserProfile | null;
  guestScore: number;
  setActiveTab: (tab: TabType) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ user, guestScore, setActiveTab }) => {
  const {
    workTime, breakTime, minutes, seconds, isActive, mode,
    handleWorkTimeChange, handleBreakTimeChange, reset, getProgressPercentage, setIsActive,
  } = usePomodoro();

  const ringColor = mode === 'work' ? 'stroke-violet-600 dark:stroke-violet-500' : 'stroke-emerald-500';
  const labelColor = mode === 'work' ? 'text-violet-600 dark:text-violet-400' : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 animate-fadeIn">
      {/* Hero / Status Banner */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet-500/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>67 dynamische Aufgabentypen · LA, DSAL &amp; BUS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-theme-primary">
              Willkommen{user ? `, ${user.displayName}` : ' zurück'}
            </h2>
            <p className="text-theme-muted text-sm leading-relaxed">
              Übe gezielt mit dynamisch generierten Aufgaben, simuliere echte Klausuren im Prüfungsmodus oder tritt im 1v1-Duell gegen Kommilitonen an.
            </p>
          </div>

          {/* KPI Pills */}
          <div className="grid grid-cols-3 gap-2.5 w-full md:w-auto shrink-0">
            <StatTile label="Gelöst" value={user ? user.solvedCount : guestScore} />
            <StatTile label="Duell-Elo" value={user ? user.elo : '—'} />
            <StatTile label="Siege" value={user ? user.duelWins : '—'} />
          </div>
        </div>
      </section>

      {/* Bento Grid: Quick Launch (left, 7 cols) + Pomodoro (right, 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Quick Launch */}
        <section
          className="lg:col-span-7 glass-panel rounded-2xl p-6 flex flex-col justify-between"
          id="home-quicknav-panel"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-theme-primary flex items-center gap-2">
                <Compass className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                <span>Schnellstart</span>
              </h3>
              <span className="text-[11px] text-theme-muted font-medium">Wähle deinen Modus</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <BentoActionCard
                icon={<BookOpen className="w-4 h-4" aria-hidden="true" />}
                accent="violet"
                title="Übungsaufgaben"
                subtitle="Unendlich viele Aufgaben mit LaTeX-Rechenweg"
                badge="67 Typen"
                onClick={() => setActiveTab('tasks')}
              />
              <BentoActionCard
                icon={<FileText className="w-4 h-4" aria-hidden="true" />}
                accent="blue"
                title="Prüfungsmodus"
                subtitle="Probeklausuren mit Zeitbudget & Note 1.0–5.0"
                badge="Klausur"
                onClick={() => setActiveTab('exam')}
              />
              <BentoActionCard
                icon={<Swords className="w-4 h-4" aria-hidden="true" />}
                accent="amber"
                title="1v1 Duelle"
                subtitle="Live-Matches mit identischen Aufgaben & Elo"
                badge="Live"
                onClick={() => setActiveTab('duels')}
              />
              <BentoActionCard
                icon={<Trophy className="w-4 h-4" aria-hidden="true" />}
                accent="emerald"
                title="Bestenliste"
                subtitle="Globale, Modul-, Aufgaben- & Elo-Rankings"
                badge="Ranking"
                onClick={() => setActiveTab('leaderboard')}
              />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-theme-border flex flex-wrap items-center justify-between gap-2 text-xs text-theme-muted">
            <span>Tipp: Nutze den schwebenden Timer rechts unten auf jeder Seite.</span>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="text-violet-600 dark:text-violet-400 hover:underline font-medium cursor-pointer"
            >
              Profil &amp; Einstellungen →
            </button>
          </div>
        </section>

        {/* Pomodoro Focus Panel */}
        <section
          className="lg:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between"
          id="home-pomodoro-panel"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-theme-primary flex items-center gap-2">
              <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
              <span>Fokus-Timer</span>
            </h3>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
              mode === 'work'
                ? 'bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400'
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
            }`}>
              {mode === 'work' ? 'Fokusphase' : 'Pause'}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-3">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" aria-hidden="true">
                <circle cx="72" cy="72" r="64" className="stroke-theme-ring fill-none" strokeWidth="6" />
                <circle
                  cx="72"
                  cy="72"
                  r="64"
                  className={`fill-none transition-all duration-1000 ${ringColor}`}
                  strokeWidth="6"
                  strokeDasharray={402}
                  strokeDashoffset={402 - (402 * getProgressPercentage()) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-bold font-display text-theme-primary tabular-nums tracking-tight">
                  {formatTime(minutes, seconds)}
                </span>
                <span className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${labelColor}`}>
                  {mode === 'work' ? 'Fokus' : 'Pause'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`h-9 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-600 dark:text-rose-400'
                    : 'bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-600/20'
                }`}
              >
                {isActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" /> Pausieren
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" /> Starten
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={reset}
                className="h-9 w-9 bg-theme-card hover:border-violet-500/30 border border-theme-border rounded-lg text-theme-muted hover:text-theme-primary transition-colors cursor-pointer flex items-center justify-center"
                title="Timer zurücksetzen"
                aria-label="Timer zurücksetzen"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-3 mt-3 pt-4 border-t border-theme-border">
            <Slider
              id="pomodoro-work-slider"
              label="Fokuszeit"
              value={workTime}
              accent="violet"
              onChange={handleWorkTimeChange}
              min={5}
              max={60}
            />
            <Slider
              id="pomodoro-break-slider"
              label="Pause"
              value={breakTime}
              accent="emerald"
              onChange={handleBreakTimeChange}
              min={1}
              max={30}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

const StatTile: React.FC<{ label: string; value: number | string }> = ({ label, value }) => (
  <div className="px-4 py-3 bg-theme-card border border-theme-border rounded-xl text-center min-w-[84px]">
    <span className="block text-xl font-bold font-display text-theme-primary tabular-nums leading-tight">
      {value}
    </span>
    <span className="block text-[10px] text-theme-muted uppercase font-semibold tracking-wider mt-1">
      {label}
    </span>
  </div>
);

const BentoActionCard: React.FC<{
  icon: React.ReactNode;
  accent: 'violet' | 'emerald' | 'blue' | 'amber';
  title: string;
  subtitle: string;
  badge: string;
  onClick: () => void;
}> = ({ icon, accent, title, subtitle, badge, onClick }) => {
  const accentStyles = {
    violet: 'bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    blue: 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400',
    amber: 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="surface-card rounded-xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer group hover:border-violet-500/35 hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between w-full">
        <div className={`p-2 rounded-lg border ${accentStyles[accent]}`}>{icon}</div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-theme-bg border border-theme-border text-theme-muted">
            {badge}
          </span>
          <ArrowUpRight
            className="w-3.5 h-3.5 text-theme-muted group-hover:text-theme-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            aria-hidden="true"
          />
        </div>
      </div>
      <div>
        <span className="font-semibold text-sm text-theme-primary block">{title}</span>
        <span className="text-xs text-theme-muted leading-snug block mt-0.5">{subtitle}</span>
      </div>
    </button>
  );
};

const Slider: React.FC<{
  id: string;
  label: string;
  value: number;
  accent: 'violet' | 'emerald';
  onChange: (v: number) => void;
  min: number;
  max: number;
}> = ({ id, label, value, accent, onChange, min, max }) => (
  <div>
    <div className="flex justify-between items-center mb-1.5">
      <label htmlFor={id} className="text-[11px] font-medium text-theme-muted">
        {label}
      </label>
      <span
        className={`text-xs font-semibold tabular-nums ${
          accent === 'violet'
            ? 'text-violet-600 dark:text-violet-400'
            : 'text-emerald-600 dark:text-emerald-400'
        }`}
      >
        {value} Min.
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step="1"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value, 10) || min)}
      className={`w-full cursor-pointer h-1.5 rounded-lg bg-theme-card ${
        accent === 'violet' ? 'accent-violet-600 dark:accent-violet-500' : 'accent-emerald-600 dark:accent-emerald-500'
      }`}
    />
  </div>
);

export default HomePage;
