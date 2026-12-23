import { useState, useEffect } from 'react';
import {
  Trophy,
  Check,
  Edit,
  Save,
  Camera,
  RefreshCw,
  Medal,
  Sparkles,
  LogIn,
  Swords,
  Flame,
  FileText,
  AlertTriangle,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { API_BASE } from '../config';
import type { UserProfile } from '../types';

interface UserStats {
  activeModulesCount: number;
  totalAttempts: number;
  currentStreak: number;
  longestStreak: number;
  activity: { date: string; count: number }[];
  weakTasks: { id: string; name: string; module: string; solved: number; revealed: number }[];
  examHistory: {
    id: string;
    moduleId: string;
    durationMin: number;
    earnedPoints: number;
    maxPoints: number;
    scorePct: number;
    grade: number;
    passed: boolean;
    createdAt: string;
  }[];
  categoryBreakdown: { category: string; earned: number; max: number; pct: number }[];
}

interface ProfilePageProps {
  user: UserProfile | null;
  guestScore: number;
  onOpenAuth: () => void;
  onUpdateProfile: (payload: { displayName: string; profilePic: string; newPassword: string }) => Promise<void>;
  onJumpToTask?: (taskId: string) => void;
}

const MODULE_LABELS: Record<string, string> = {
  lin_alg: 'Lineare Algebra',
  algo_struct: 'DSAL',
  datkom: 'Datenkommunikation',
  buk: 'BuK',
  os: 'Betriebssysteme',
  formal_sys: 'Formale Systeme',
};

export const ProfilePage: React.FC<ProfilePageProps> = ({
  user,
  guestScore,
  onOpenAuth,
  onUpdateProfile,
  onJumpToTask,
}) => {
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [editDisplayName, setEditDisplayName] = useState<string>(user?.displayName || '');
  const [editPassword, setEditPassword] = useState<string>('');
  const [editProfilePic, setEditProfilePic] = useState<string>(user?.profilePic || '');
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    if (!user) {
      setStats(null);
      return;
    }
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    fetch(`${API_BASE}/api/auth/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStats(data);
      })
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 animate-fadeIn" id="profile-details-panel">
        <div className="glass-panel rounded-2xl p-8 text-center">
          <div className="max-w-md mx-auto py-4">
            <div className="p-2.5 bg-violet-500/10 rounded-xl border border-violet-500/20 text-violet-600 dark:text-violet-400 w-fit mx-auto mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold font-display text-theme-primary mb-2">Erstelle ein Profil</h2>
            <p className="text-theme-muted text-sm mb-6 leading-relaxed">
              Melde dich an, um deine Punkte, Lern-Streak, 12-Wochen-Heatmap und Prüfungs-Historie dauerhaft zu sichern.
            </p>
            <div className="p-4 bg-theme-card rounded-xl border border-theme-border text-left mb-6">
              <span className="text-[11px] text-theme-muted font-semibold uppercase tracking-wider block mb-1">
                Aktuelle Session (Gast)
              </span>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-theme-secondary">Gelöste Aufgaben:</span>
                <span className="text-lg font-bold tabular-nums text-violet-600 dark:text-violet-400">
                  {guestScore}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-colors shadow-sm cursor-pointer text-sm flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" /> Profil erstellen / Einloggen
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        alert('Das Bild darf maximal 1.5 MB groß sein.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) setEditProfilePic(event.target.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      await onUpdateProfile({
        displayName: editDisplayName,
        profilePic: editProfilePic,
        newPassword: editPassword,
      });
      setMessage({ type: 'success', text: 'Profil erfolgreich aktualisiert!' });
      setEditPassword('');
      setIsEditMode(false);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Verbindung fehlgeschlagen.' });
    } finally {
      setSaving(false);
    }
  };

  const passedExamsCount = stats?.examHistory.filter((e) => e.passed).length ?? 0;
  const totalExamsCount = stats?.examHistory.length ?? 0;
  const currentStreak = stats?.currentStreak ?? 0;
  const longestStreak = stats?.longestStreak ?? 0;

  // Build the last 7 days for the Duolingo-style weekly streak tracker
  const last7Days = (() => {
    const activityMap = new Map<string, number>();
    for (const d of stats?.activity ?? []) {
      activityMap.set(d.date, d.count);
    }
    const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    const result: { date: string; label: string; count: number; isToday: boolean }[] = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - offset);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      result.push({
        date: iso,
        label: offset === 0 ? 'Heute' : dayNames[dt.getDay()],
        count: activityMap.get(iso) ?? 0,
        isToday: offset === 0,
      });
    }
    return result;
  })();

  const todayCount = last7Days[last7Days.length - 1]?.count ?? 0;
  const streakActiveToday = todayCount > 0;
  const streakMilestones = [3, 7, 14, 30, 50, 100, 365];
  const nextMilestone = streakMilestones.find((m) => m > currentStreak) ?? currentStreak + 30;
  const milestonePct = Math.min(100, Math.round((currentStreak / nextMilestone) * 100));

  return (
    <div className="w-full max-w-4xl mx-auto px-4 space-y-5 animate-fadeIn" id="profile-details-panel">
      {/* Main Profile Card */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8">
        {!isEditMode ? (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-violet-600 flex items-center justify-center overflow-hidden border border-theme-border shrink-0">
                {user.profilePic ? (
                  <img src={user.profilePic} className="w-full h-full object-cover" alt="Profilbild" />
                ) : (
                  <span className="text-xl font-bold text-white uppercase">
                    {user.displayName.substring(0, 2)}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold font-display text-theme-primary leading-tight">
                  {user.displayName}
                </h2>
                <p className="text-theme-muted text-xs font-medium mt-0.5">
                  @{user.username} · Dabei seit {new Date(user.createdAt).toLocaleDateString('de-DE')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsEditMode(true);
                setEditDisplayName(user.displayName);
                setEditProfilePic(user.profilePic || '');
                setEditPassword('');
                setMessage(null);
              }}
              className="px-3.5 py-2 surface-card hover:border-violet-500/40 text-theme-secondary hover:text-theme-primary text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Edit className="w-3.5 h-3.5" /> Bearbeiten
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mb-6 pb-6 border-b border-theme-border">
            <h3 className="text-base font-bold font-display text-theme-primary">Profil bearbeiten</h3>
            <div className="flex items-center gap-4 p-4 bg-theme-card border border-theme-border rounded-xl">
              <div className="relative w-14 h-14 rounded-xl bg-theme-input flex items-center justify-center overflow-hidden border border-theme-border shrink-0">
                {editProfilePic ? (
                  <img src={editProfilePic} className="w-full h-full object-cover" alt="Vorschau" />
                ) : (
                  <span className="text-xl font-bold text-theme-muted uppercase">
                    {editDisplayName.substring(0, 2)}
                  </span>
                )}
                <label className="absolute inset-0 bg-black/50 hover:bg-black/60 cursor-pointer flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Camera className="w-5 h-5 text-white" />
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>
              <div>
                <span className="text-xs font-semibold text-theme-primary block mb-0.5">Profilbild ändern</span>
                <span className="text-[11px] text-theme-muted block">
                  Klicke auf das Bild zum Auswählen (max. 1,5 MB, PNG/JPG).
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-theme-secondary mb-1.5">Anzeigename</label>
                <input
                  type="text"
                  required
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary text-sm focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-secondary mb-1.5">
                  Neues Passwort (optional)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leer lassen, falls unverändert"
                  className="w-full px-3.5 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary text-sm focus:border-violet-500"
                />
              </div>
            </div>
            {message && (
              <div
                className={`p-3 text-xs font-medium rounded-xl ${
                  message.type === 'success'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400'
                }`}
              >
                {message.text}
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving || editDisplayName.trim().length < 2}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Speichern
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditMode(false);
                  setMessage(null);
                }}
                className="px-4 py-2 surface-card text-theme-secondary hover:text-theme-primary font-semibold rounded-xl text-xs cursor-pointer"
              >
                Abbrechen
              </button>
            </div>
          </form>
        )}

        {/* Duolingo-Style Streak Hero Card */}
        <div
          className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 mb-6 border transition-all ${
            streakActiveToday
              ? 'bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-rose-500/10 border-amber-500/40 shadow-sm'
              : currentStreak > 0
              ? 'bg-gradient-to-br from-amber-500/10 via-theme-card to-theme-card border-amber-500/35'
              : 'bg-theme-card border-theme-border'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            {/* Left: Big Flame + Counter + Status */}
            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border ${
                  streakActiveToday
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white border-amber-300/60 shadow-lg shadow-orange-500/25'
                    : currentStreak > 0
                    ? 'bg-amber-500/15 text-amber-500 border-amber-500/40'
                    : 'bg-theme-bg text-theme-muted border-theme-border'
                }`}
              >
                <Flame
                  className={`w-9 h-9 ${streakActiveToday ? 'fill-white/25' : ''}`}
                  strokeWidth={2.2}
                />
              </div>

              <div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-extrabold font-display tabular-nums text-theme-primary leading-none">
                    {currentStreak}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-theme-primary">
                    {currentStreak === 1 ? 'Tag Streak' : 'Tage Streak'}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-theme-bg/80 border border-theme-border text-theme-muted">
                    Rekord: {longestStreak} {longestStreak === 1 ? 'Tag' : 'Tage'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-theme-secondary mt-1.5 font-medium">
                  {streakActiveToday
                    ? `Stark! Heute schon ${todayCount} ${todayCount === 1 ? 'Aufgabe' : 'Aufgaben'} gelöst — deine Streak ist gesichert.`
                    : currentStreak > 0
                    ? 'Löse heute noch 1 Aufgabe, damit deine Streak nicht abreißt!'
                    : 'Löse heute deine erste Aufgabe und starte eine neue Lern-Streak!'}
                </p>
              </div>
            </div>

            {/* Right: 7-Day Duolingo Week Circles */}
            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-theme-border/60">
              {last7Days.map((day) => {
                const done = day.count > 0;
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} ${day.count === 1 ? 'Aufgabe' : 'Aufgaben'}`}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all border-2 ${
                        done
                          ? 'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-400 text-white shadow-sm shadow-orange-500/20'
                          : day.isToday
                          ? 'bg-amber-500/10 border-dashed border-amber-500/60 text-amber-600 dark:text-amber-400'
                          : 'bg-theme-bg border-theme-border text-theme-muted/40'
                      }`}
                    >
                      {done ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : day.isToday ? (
                        <Flame className="w-4 h-4 opacity-70" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-semibold ${
                        day.isToday
                          ? 'text-amber-600 dark:text-amber-400 font-bold'
                          : 'text-theme-muted'
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Milestone progress bar */}
          <div className="mt-4 pt-3 border-t border-theme-border/50 flex items-center gap-3">
            <span className="text-[11px] font-semibold text-theme-muted shrink-0">
              Nächstes Ziel: {nextMilestone} Tage
            </span>
            <div className="flex-1 h-2 rounded-full bg-theme-bg/80 overflow-hidden border border-theme-border/50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
                style={{ width: `${milestonePct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
              {currentStreak}/{nextMilestone}
            </span>
          </div>
        </div>

        {/* Top KPIs (3 meaningful cards — removed "Aktive Module") */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <StatCard
            icon={<Trophy className="w-4 h-4" />}
            color="violet"
            label="Gelöst"
            value={user.solvedCount}
            sub={stats ? `${stats.totalAttempts} Bearbeitungen gesamt` : 'Aufgaben'}
          />
          <StatCard
            icon={<Swords className="w-4 h-4" />}
            color="blue"
            label="Duell-Elo"
            value={user.elo}
            sub={`${user.duelWins}S · ${user.duelLosses}N`}
          />
          <StatCard
            icon={<FileText className="w-4 h-4" />}
            color="emerald"
            label="Probeklausuren"
            value={passedExamsCount}
            sub={
              totalExamsCount > 0
                ? `${passedExamsCount} von ${totalExamsCount} bestanden`
                : 'Noch keine absolviert'
            }
          />
        </div>

        {/* 12-Week Activity Heatmap */}
        {stats && (
          <div className="p-4 bg-theme-card border border-theme-border rounded-xl mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                Lernaktivität (letzte 12 Wochen)
              </span>
              <span className="text-[11px] text-theme-muted tabular-nums">
                {stats.totalAttempts} Bearbeitungen gesamt
              </span>
            </div>
            <div className="grid grid-rows-7 grid-flow-col gap-1 overflow-x-auto pb-1">
              {stats.activity.map((day) => {
                const intensity =
                  day.count === 0
                    ? 'bg-theme-bg border-theme-border'
                    : day.count <= 2
                    ? 'bg-emerald-500/25 border-emerald-500/30'
                    : day.count <= 5
                    ? 'bg-emerald-500/55 border-emerald-500/50'
                    : 'bg-emerald-600 border-emerald-600';
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} Aufgabe${day.count === 1 ? '' : 'n'}`}
                    className={`w-3.5 h-3.5 rounded-[3px] border ${intensity}`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Module Elo Grid */}
        <h3 className="text-xs font-semibold text-theme-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Swords className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" /> Duell-Ratings nach Fach
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <EloChip label="Lineare Algebra" value={user.eloLinAlg} />
          <EloChip label="DSAL" value={user.eloAlgoStruct} />
          <EloChip label="Betriebssysteme" value={user.eloOs} />
          <EloChip label="Gesamt" value={user.elo} />
        </div>
      </div>

      {/* Exam History & Weak Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Exam History */}
        <section className="glass-panel rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-theme-primary flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Prüfungs-Historie
          </h3>
          {stats && stats.examHistory.length > 0 ? (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {stats.examHistory.map((ex) => (
                <div
                  key={ex.id}
                  className="p-3 rounded-xl bg-theme-card border border-theme-border flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-theme-primary block truncate">
                      {MODULE_LABELS[ex.moduleId] || ex.moduleId} ({ex.durationMin} Min.)
                    </span>
                    <span className="text-[11px] text-theme-muted block mt-0.5 tabular-nums">
                      {new Date(ex.createdAt).toLocaleDateString('de-DE')} · {ex.earnedPoints}/{ex.maxPoints} Pkt. ({Math.round(ex.scorePct)}%)
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums shrink-0 border ${
                      ex.passed
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    Note {ex.grade.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-theme-muted py-6 text-center">
              Noch keine Probeklausuren abgeschlossen. Starte deine erste Prüfung im Tab „Prüfung“.
            </p>
          )}

          {stats && stats.categoryBreakdown.length > 0 && (
            <div className="mt-5 pt-4 border-t border-theme-border space-y-2.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                Trefferquote nach Kategorie
              </span>
              {stats.categoryBreakdown.slice(0, 5).map((cat) => (
                <div key={cat.category}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-theme-secondary font-medium truncate">{cat.category}</span>
                    <span className="text-theme-muted tabular-nums font-semibold">{cat.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-theme-card rounded-full overflow-hidden border border-theme-border/60">
                    <div
                      className={`h-full rounded-full ${
                        cat.pct >= 75 ? 'bg-emerald-500' : cat.pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Weak Topics & Achievements */}
        <section className="glass-panel rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-theme-primary flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Übe nochmal (Schwachstellen)
            </h3>
            {stats && stats.weakTasks.length > 0 ? (
              <div className="space-y-2">
                {stats.weakTasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-theme-card border border-theme-border flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-theme-primary block truncate">{t.name}</span>
                      <span className="text-[11px] text-theme-muted block">
                        {t.revealed}× aufgedeckt · {t.solved}× gelöst
                      </span>
                    </div>
                    {onJumpToTask && (
                      <button
                        type="button"
                        onClick={() => onJumpToTask(t.id)}
                        className="px-2.5 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-semibold rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                      >
                        Üben <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-theme-muted py-3">
                Bisher keine auffälligen Schwachstellen – super!
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-theme-border">
            <h3 className="text-xs font-semibold text-theme-muted uppercase tracking-wider mb-3">Erfolge</h3>
            <div className="space-y-2">
              <Achievement
                icon={<Medal className="w-4 h-4" />}
                title="Erster Schritt"
                desc="Erste Übungsaufgabe richtig gelöst."
                unlocked={user.solvedCount >= 1}
              />
              <Achievement
                icon={<Medal className="w-4 h-4" />}
                title="Routiniert"
                desc="Mindestens 10 Aufgaben erfolgreich gelöst."
                unlocked={user.solvedCount >= 10}
              />
              <Achievement
                icon={<Flame className="w-4 h-4" />}
                title="Dranbleiber"
                desc="3 Tage in Folge geübt."
                unlocked={(stats?.longestStreak ?? 0) >= 3}
              />
              <Achievement
                icon={<FileText className="w-4 h-4" />}
                title="Klausurreif"
                desc="Mindestens eine Probeklausur bestanden."
                unlocked={passedExamsCount >= 1}
              />
              <Achievement
                icon={<Swords className="w-4 h-4" />}
                title="Duellant"
                desc="Erstes 1v1-Duell gewonnen."
                unlocked={user.duelWins >= 1}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const EloChip: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="px-3.5 py-2.5 bg-theme-card border border-theme-border rounded-xl flex items-center justify-between">
    <span className="text-xs text-theme-muted font-medium truncate">{label}</span>
    <span className="text-sm font-bold tabular-nums text-theme-primary ml-2">{value}</span>
  </div>
);

const StatCard: React.FC<{
  icon: React.ReactNode;
  color: 'violet' | 'emerald' | 'blue' | 'amber';
  label: string;
  value: number | string;
  sub: string;
}> = ({ icon, color, label, value, sub }) => {
  const colorMap = {
    violet: 'text-violet-600 dark:text-violet-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    blue: 'text-sky-600 dark:text-sky-400',
    amber: 'text-amber-600 dark:text-amber-400',
  };
  return (
    <div className="p-3.5 bg-theme-card border border-theme-border rounded-xl flex flex-col justify-between">
      <div className={`flex items-center justify-between ${colorMap[color]} mb-2`}>
        {icon}
        <span className="text-[10px] text-theme-muted font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <div>
        <span className="text-xl font-bold font-display tabular-nums text-theme-primary block leading-tight">
          {value}
        </span>
        <span className="block text-[11px] text-theme-muted mt-0.5">{sub}</span>
      </div>
    </div>
  );
};

const Achievement: React.FC<{
  icon: React.ReactNode;
  title: string;
  desc: string;
  unlocked: boolean;
}> = ({ icon, title, desc, unlocked }) => (
  <div
    className={`flex items-center gap-3 p-3 rounded-xl border transition-opacity ${
      unlocked
        ? 'bg-theme-card border-theme-border opacity-100'
        : 'bg-theme-card/40 border-theme-border/40 opacity-45'
    }`}
  >
    <span className={unlocked ? 'text-violet-600 dark:text-violet-400' : 'text-theme-muted'}>{icon}</span>
    <div className="min-w-0">
      <h4 className="text-xs font-semibold text-theme-primary">{title}</h4>
      <p className="text-[11px] text-theme-muted truncate">{desc}</p>
    </div>
  </div>
);

export default ProfilePage;
