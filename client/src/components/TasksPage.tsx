import { useState, useEffect } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';
import { ModuleSelector } from './ModuleSelector';
import { GenericTaskRunner } from './GenericTaskRunner';
import { BusTaskRunner } from './BusTaskRunner';
import { PageTableTaskRunner } from './PageTableTaskRunner';
import { SchedulingDragDropRunner } from './SchedulingDragDropRunner';
import { DatkomFlashcardRunner } from './DatkomFlashcardRunner';
import { BukProofRunner } from './BukProofRunner';
import { BukKnowledgeRunner } from './BukKnowledgeRunner';
import { LEADERBOARD_MODULE_TASKS } from '../hooks/useLeaderboard';
import { API_BASE } from '../config';
import type { LeaderboardItem } from '../types';

// Flat lookup of task id -> human-readable label, derived from the shared
// module/task mapping so the side leaderboard shows the correct task type.
const TASK_LABELS: Record<string, string> = Object.fromEntries(
  LEADERBOARD_MODULE_TASKS.flatMap((m) => m.tasks.map((t) => [t.id, t.label])),
);

interface TasksPageProps {
  activeTaskId: string | null;
  activeModuleId: string;
  setActiveModuleId: (id: string) => void;
  setActiveTaskId: (id: string | null) => void;
  user: { id: string; username: string } | null;
  sideLeaderboard: LeaderboardItem[];
  loadingSideLeaderboard: boolean;
  onSolved: () => void;
  semesterFilter: 'all' | '2' | '3';
  onSemesterFilterChange: (sem: 'all' | '2' | '3') => void;
  onOpenWiki?: (slug: string) => void;
}

const MODULE_LABELS: Record<string, string> = {
  lin_alg: 'LA - Lineare Algebra',
  os: 'BUS - Betriebssysteme',
  formal_sys: 'FOSAP - Formale Systeme',
  algo_struct: 'DSAL - Algorithmen & Datenstrukturen',
  datkom: 'DatKom - Datenkommunikation',
  buk: 'BuK - Berechenbarkeit und Komplexität',
};

export const TasksPage: React.FC<TasksPageProps> = ({
  activeTaskId, activeModuleId, setActiveModuleId, setActiveTaskId,
  user, sideLeaderboard, loadingSideLeaderboard, onSolved,
  semesterFilter, onSemesterFilterChange, onOpenWiki,
}) => {
  const [taskProgress, setTaskProgress] = useState<Record<string, { solved: number; revealed: number }>>({});

  useEffect(() => {
    if (activeTaskId !== null) return;
    let cancelled = false;

    const loadProgress = async () => {
      const token = localStorage.getItem('auth_token');
      if (user && token) {
        try {
          const res = await fetch(`${API_BASE}/api/auth/stats`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok && !cancelled) {
            const data = await res.json();
            if (data?.taskProgress && typeof data.taskProgress === 'object') {
              setTaskProgress(data.taskProgress);
            }
          }
        } catch {
          // ignore fetch errors
        }
      } else {
        try {
          const raw = localStorage.getItem('aufgabengenerator_task_progress');
          const parsed = raw ? JSON.parse(raw) : {};
          if (!cancelled && parsed && typeof parsed === 'object') {
            setTaskProgress(parsed);
          }
        } catch {
          if (!cancelled) setTaskProgress({});
        }
      }
    };

    loadProgress();
    return () => {
      cancelled = true;
    };
  }, [user, activeTaskId]);

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 items-stretch animate-fadeIn" id="tasks-split-layout">
      <div className="flex-grow min-w-0 flex items-center justify-center">
        {activeTaskId === 'os_bus_anki' ? (
          <BusTaskRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
          />
        ) : activeTaskId === 'os_page_table' ? (
          <PageTableTaskRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
          />
        ) : activeTaskId === 'os_scheduling_gantt' ? (
          <SchedulingDragDropRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
          />
        ) : activeTaskId === 'datkom_flashcards' ? (
          <DatkomFlashcardRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
          />
        ) : activeTaskId === 'buk_knowledge' ? (
          <BukKnowledgeRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
          />
        ) : activeTaskId?.startsWith('buk_proof_') ? (
          <BukProofRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
            onOpenWiki={onOpenWiki}
          />
        ) : activeTaskId ? (
          <GenericTaskRunner
            taskType={activeTaskId}
            user={user}
            onSolved={onSolved}
            onBackToSelector={() => setActiveTaskId(null)}
          />
        ) : (
          <ModuleSelector
            activeModule={activeModuleId}
            onActiveModuleChange={setActiveModuleId}
            onSelectTask={(taskId) => setActiveTaskId(taskId)}
            taskProgress={taskProgress}
            semesterFilter={semesterFilter}
            onSemesterFilterChange={onSemesterFilterChange}
          />
        )}
      </div>

      <div className="w-full lg:w-[330px] shrink-0">
        <div className="glass-panel rounded-2xl p-5 h-full flex flex-col justify-between min-h-[400px]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Trophy className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
              <h3 className="font-semibold font-display text-sm text-theme-primary">
                {activeTaskId ? 'Aufgaben-Rangliste' : 'Fach-Rangliste'}
              </h3>
            </div>
            <span className="text-[11px] font-medium text-theme-muted block mb-4 border-b border-theme-border pb-2.5 truncate">
              {activeTaskId ? TASK_LABELS[activeTaskId] || activeTaskId : MODULE_LABELS[activeModuleId] || 'LA - Lineare Algebra'}
            </span>

            {loadingSideLeaderboard ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <RefreshCw className="w-5 h-5 text-violet-500 animate-spin" aria-hidden="true" />
                <p className="text-xs text-theme-muted">Rangliste wird geladen...</p>
              </div>
            ) : sideLeaderboard.length > 0 ? (
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {sideLeaderboard.map((item, idx) => (
                  <LeaderboardRow key={idx} item={item} rank={idx} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-theme-muted text-xs leading-relaxed">
                Noch keine Einträge vorhanden.<br />Löse Aufgaben, um hier zu erscheinen!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const LeaderboardRow: React.FC<{ item: LeaderboardItem; rank: number }> = ({ item, rank }) => {
  const rankStyle =
    rank === 0 ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30' :
    rank === 1 ? 'bg-theme-bg border border-theme-border text-theme-secondary' :
    rank === 2 ? 'bg-amber-700/15 text-amber-700 dark:text-amber-500 border border-amber-700/25' :
    'bg-theme-bg border border-theme-border/60 text-theme-muted';

  return (
    <div
      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-colors ${
        item.isUser ? 'bg-violet-500/10 border-violet-500/35' : 'bg-theme-card border-theme-border'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`w-5 h-5 rounded-md flex items-center justify-center font-semibold text-[10px] shrink-0 tabular-nums ${rankStyle}`}>{rank + 1}</span>
        <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center overflow-hidden border border-theme-border shrink-0">
          {item.profilePic ? (
            <img src={item.profilePic} className="w-full h-full object-cover" alt="" />
          ) : (
            <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400 uppercase">{item.displayName.substring(0, 2)}</span>
          )}
        </div>
        <div className="truncate">
          <span className="font-semibold text-theme-primary block truncate">{item.displayName}</span>
          <span className="block text-[10px] text-theme-muted truncate">@{item.username}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0 font-bold tabular-nums text-theme-primary ml-2">
        <span>{item.solvedCount}</span>
        <span className="text-[10px] text-theme-muted font-normal">pts</span>
      </div>
    </div>
  );
};

export default TasksPage;
