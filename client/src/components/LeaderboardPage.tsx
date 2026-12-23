import { RefreshCw, Swords } from 'lucide-react';
import type { LeaderboardItem, LeaderboardFilterType, EloLeaderboardItem } from '../types';
import { LEADERBOARD_MODULE_TASKS } from '../hooks/useLeaderboard';

interface LeaderboardPageProps {
  leaderboard: LeaderboardItem[];
  loading: boolean;
  filter: LeaderboardFilterType;
  setFilter: (f: LeaderboardFilterType) => void;
  moduleFilter: string;
  setModuleFilter: (m: string) => void;
  taskFilter: string;
  setTaskFilter: (t: string) => void;
  taskModuleFilter: string;
  setTaskModuleFilter: (m: string) => void;
  eloLeaderboard: EloLeaderboardItem[];
}

const FILTERS: { value: LeaderboardFilterType; label: string }[] = [
  { value: 'global', label: 'Gesamt' },
  { value: 'module', label: 'Modul' },
  { value: 'task', label: 'Aufgabe' },
  { value: 'elo', label: 'Elo' },
];

const MODULES: { value: string; label: string; duelEnabled?: boolean }[] = [
  { value: 'Lineare Algebra', label: 'LA', duelEnabled: true },
  { value: 'Betriebssysteme', label: 'BUS', duelEnabled: true },
  { value: 'Formale Systeme', label: 'FOSAP', duelEnabled: true },
  { value: 'Algorithmen & Datenstrukturen', label: 'DSAL', duelEnabled: true },
  { value: 'Datenkommunikation', label: 'DatKom', duelEnabled: true },
  { value: 'Berechenbarkeit und Komplexität', label: 'BuK', duelEnabled: false },
];

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({
  leaderboard, loading, filter, setFilter,
  moduleFilter, setModuleFilter, taskFilter, setTaskFilter,
  taskModuleFilter, setTaskModuleFilter,
  eloLeaderboard,
}) => {
  const activeIndex = FILTERS.findIndex((f) => f.value === filter);
  const taskModule = LEADERBOARD_MODULE_TASKS.find((m) => m.module === taskModuleFilter);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 animate-fadeIn" id="leaderboard-ranking-panel">
      <div className="relative glass-panel rounded-2xl p-6 md:p-8">
        {/* Layout-independent loading indicator: absolutely positioned so it never
            shifts the header or list and therefore cannot cause flicker. */}
        <div
          className={`absolute top-0 left-0 h-0.5 rounded-t-2xl bg-violet-500 transition-opacity duration-200 ${
            loading ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ width: '40%' }}
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between mb-1.5">
          <h2 className="text-2xl font-bold font-display tracking-tight text-theme-primary">Bestenliste</h2>
          {/* Spinner is absolutely positioned -> no layout shift, no wackeln. */}
          {loading && leaderboard.length > 0 && (
            <RefreshCw className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-violet-500 animate-spin" />
          )}
        </div>
        <p className="text-theme-muted text-sm mb-5">Messe dich mit deinen Kommilitonen.</p>

        {/* Segmented control for the leaderboard type */}
        <div className="relative flex p-1 mb-4 bg-theme-card border border-theme-border rounded-xl">
          <span
            className="absolute top-1 bottom-1 rounded-lg bg-theme-bg border border-theme-border shadow-sm transition-transform duration-200 ease-out"
            style={{
              width: 'calc((100% - 0.5rem) / 4)',
              transform: `translateX(${activeIndex * 100}%)`,
            }}
          />
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`relative z-10 flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                filter === f.value
                  ? 'text-theme-primary'
                  : 'text-theme-muted hover:text-theme-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Contextual chip selectors. Collapsing uses the CSS-grid trick
            (grid-rows 1fr/0fr) which reliably collapses height to 0 and, combined
            with pointer-events-none, prevents the hidden section from overlapping
            and intercepting clicks on the visible one. */}
        <div className="overflow-hidden">
          {/* The module chips are the SINGLE module selector, reused by BOTH the
              "Modul" and "Aufgabe" tabs (hidden only on "Gesamt"). On the
              "Aufgabe" tab they also drive which module's tasks are shown, so
              there is only ONE module row instead of two. Switching between
              Modul and Aufgabe now only animates the task row in/out. */}
          <div
            className={`grid transition-all duration-300 ease-out ${
              filter === 'module' || filter === 'task' || filter === 'elo'
                ? 'grid-rows-[1fr] opacity-100 mb-4'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-wrap gap-2">
                {/* Gesamt button for Elo tab */}
                {filter === 'elo' && (
                  <button
                    type="button"
                    onClick={() => setModuleFilter('Gesamt')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      moduleFilter === 'Gesamt'
                        ? 'bg-violet-500/15 border-violet-500/40 text-violet-600 dark:text-violet-400'
                        : 'bg-theme-card border-theme-border text-theme-muted hover:text-theme-secondary hover:border-theme-muted/40'
                    }`}
                  >
                    Gesamt
                  </button>
                )}
                {MODULES.filter((m) => filter !== 'elo' || m.duelEnabled !== false).map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => {
                      setModuleFilter(m.value);
                      // On the Elo tab we only need the module selection to drive
                      // the per-module Elo leaderboard; the task list is irrelevant.
                      if (filter !== 'elo') {
                        // Reuse the same module selection for the Aufgabe tab so the
                        // task list follows the chosen module and we avoid a second,
                        // duplicate module row.
                        setTaskModuleFilter(m.value);
                        const firstTask = LEADERBOARD_MODULE_TASKS.find(
                          (x) => x.module === m.value
                        )?.tasks[0];
                        if (firstTask) setTaskFilter(firstTask.id);
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      moduleFilter === m.value
                        ? 'bg-violet-500/15 border-violet-500/40 text-violet-600 dark:text-violet-400'
                        : 'bg-theme-card border-theme-border text-theme-muted hover:text-theme-secondary hover:border-theme-muted/40'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Task filter: the module is already chosen via the shared module
              chips above, so here we only show the tasks of that module. */}
          <div
            className={`grid transition-all duration-300 ease-out ${
              filter === 'task' ? 'grid-rows-[1fr] opacity-100 mb-4' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-wrap gap-2">
                {taskModule?.tasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTaskFilter(t.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      taskFilter === t.id
                        ? 'bg-violet-500/15 border-violet-500/40 text-violet-600 dark:text-violet-400'
                        : 'bg-theme-card border-theme-border text-theme-muted hover:text-theme-secondary hover:border-theme-muted/40'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* The list stays mounted with the previous data during a refetch and is
            simply swapped in place when new data arrives -> no flicker, no dim.
            The loading state is shown ONLY via the absolutely-positioned top bar
            and corner spinner above. We must NOT render a separate spinner block
            here: when the previous list was empty, that block would briefly resize
            the panel (taller spinner) and then collapse again -> the "flicker".
            A FIXED height (not min-height) keeps the panel stable when switching
            between a populated list and the empty-state message: a populated list
            can be much taller than the empty state, so min-height would still let
            the panel shrink/grow on tab switch -> flicker. With a fixed height the
            panel never resizes; long lists scroll internally. */}
        <div className="h-[28rem]">
          {filter === 'elo' ? (
            eloLeaderboard.length > 0 ? (
              <div className="h-full overflow-y-auto space-y-2.5 pr-1">
                {eloLeaderboard.map((item, index) => (
                  <EloLeaderboardRow key={index} item={item} rank={index} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-theme-muted text-sm">
                Noch keine Elo-Werte vorhanden. Spiele ein Duell, um hier zu erscheinen!
              </div>
            )
          ) : leaderboard.length > 0 ? (
            <div className="h-full overflow-y-auto space-y-2.5 pr-1">
              {leaderboard.map((item, index) => (
                <LeaderboardRow key={index} item={item} rank={index} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-theme-muted text-sm">
              Keine Einträge für diese Filter-Auswahl vorhanden. Löse Aufgaben, um hier zu erscheinen!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LeaderboardRow: React.FC<{ item: LeaderboardItem; rank: number }> = ({ item, rank }) => {
  const rankStyle =
    rank === 0 ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/35' :
    rank === 1 ? 'bg-theme-card border border-theme-border text-theme-secondary font-bold' :
    rank === 2 ? 'bg-amber-700/20 text-amber-800 dark:text-amber-600 border border-amber-700/35' :
    'bg-theme-card border border-theme-border text-theme-muted font-bold';

  return (
    <div
      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
        item.isUser ? 'bg-purple-500/10 dark:bg-purple-500/15 border-purple-500/35 shadow-sm' : 'bg-theme-card border-theme-border'
      }`}
    >
      <div className="flex items-center gap-4.5">
        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${rankStyle}`}>{rank + 1}</span>
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center overflow-hidden border border-theme-border shrink-0">
          {item.profilePic ? (
            <img src={item.profilePic} className="w-full h-full object-cover" alt="" />
          ) : (
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase">{item.displayName.substring(0, 2)}</span>
          )}
        </div>
        <div>
          <span className="font-bold text-theme-primary">{item.displayName}</span>
          <span className="block text-[10px] text-theme-muted font-semibold">@{item.username}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-extrabold text-theme-primary">{item.solvedCount}</span>
        <span className="text-xs text-theme-muted font-medium">gelöst</span>
      </div>
    </div>
  );
};

const EloLeaderboardRow: React.FC<{ item: EloLeaderboardItem; rank: number }> = ({ item, rank }) => {
  const rankStyle =
    rank === 0 ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/35' :
    rank === 1 ? 'bg-theme-card border border-theme-border text-theme-secondary font-bold' :
    rank === 2 ? 'bg-amber-700/20 text-amber-800 dark:text-amber-600 border border-amber-700/35' :
    'bg-theme-card border border-theme-border text-theme-muted font-bold';

  return (
    <div
      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
        item.isUser ? 'bg-purple-500/10 dark:bg-purple-500/15 border-purple-500/35 shadow-sm' : 'bg-theme-card border-theme-border'
      }`}
    >
      <div className="flex items-center gap-4.5">
        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${rankStyle}`}>{rank + 1}</span>
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center overflow-hidden border border-theme-border shrink-0">
          {item.profilePic ? (
            <img src={item.profilePic} className="w-full h-full object-cover" alt="" />
          ) : (
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase">{item.displayName.substring(0, 2)}</span>
          )}
        </div>
        <div>
          <span className="font-bold text-theme-primary">{item.displayName}</span>
          <span className="block text-[10px] text-theme-muted font-semibold">@{item.username}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Swords className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        <span className="font-extrabold text-theme-primary">{item.elo}</span>
        <span className="text-xs text-theme-muted font-medium">Elo</span>
      </div>
    </div>
  );
};

export default LeaderboardPage;
