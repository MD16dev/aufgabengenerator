import React, { useEffect, useMemo, useState } from 'react';
import {
  Swords,
  Users,
  Trophy,
  ArrowRight,
  LogOut,
  Search,
  Sparkles,
  Check,
  Loader2,
} from 'lucide-react';
import { useDuelSocket } from '../hooks/useDuelSocket';
import type { UserProfile } from '../types';
import {
  queueKeyString,
  parseQueueKey,
  DUEL_LIMITS,
  type DuelLimit,
} from '../../../server/src/services/duel/types';

interface DuelModule {
  id: string;
  name: string;
  abbreviation: string;
  tasks: { id: string; name: string }[];
}

const MODULES: DuelModule[] = [
  {
    id: 'lin_alg',
    name: 'Lineare Algebra',
    abbreviation: 'LA',
    tasks: [
      { id: 'lin_alg_det', name: '2x2 Determinante' },
      { id: 'lin_alg_det3x3', name: '3x3 Determinante (Sarrus)' },
      { id: 'lin_alg_matmul', name: 'Matrizenmultiplikation' },
      { id: 'calc_gl_n_cardinality', name: 'Kardinalität GL_n' },
      { id: 'calc_param_determinant_finite_field', name: 'Determinante mit Parameter' },
      { id: 'calc_poly_mapping_matrix', name: 'Darstellungsmatrix' },
      { id: 'calc_eigenbasis', name: 'Eigenbasis' },
      { id: 'calc_linear_code_parameters', name: 'Parameter linearer Codes' },
    ],
  },
  {
    id: 'datkom',
    name: 'Datenkommunikation',
    abbreviation: 'DatKom',
    tasks: [
      { id: 'datkom_l1_nyquist_shannon', name: 'Nyquist & Shannon' },
      { id: 'datkom_l1_latency_bdp_dbm', name: 'Latenz, BDP & dBm' },
      { id: 'datkom_l1_cdm', name: 'Code Division Multiplexing' },
      { id: 'datkom_l2_bit_stuffing', name: 'Bit-Stuffing (HDLC)' },
      { id: 'datkom_l2_crc', name: 'CRC-Prüfsumme' },
      { id: 'datkom_l2_hamming', name: 'Hamming-Code' },
      { id: 'datkom_l2_per_parity', name: 'Paketfehlerrate (PER)' },
      { id: 'datkom_l2_arq_efficiency', name: 'Stop-and-Wait & Sliding-Window' },
      { id: 'datkom_l2_aloha_csma', name: 'ALOHA, CSMA/CD & Token-Ring' },
      { id: 'datkom_l3_subnetting', name: 'IPv4-Subnetting & LPM' },
      { id: 'datkom_l3_fragmentation', name: 'IPv4-Fragmentierung' },
      { id: 'datkom_l3_ip_header_ipv6', name: 'IPv4-Hex-Header & IPv6' },
      { id: 'datkom_l3_distance_vector', name: 'Distance-Vector-Update' },
      { id: 'datkom_l4_tcp_seq_ack', name: 'TCP SEQ & ACK' },
      { id: 'datkom_l4_tcp_flow_control', name: 'TCP Flusskontrolle (rwnd)' },
      { id: 'datkom_l4_checksum', name: 'Internet-Prüfsumme (16-Bit)' },
    ],
  },
  {
    id: 'algo_struct',
    name: 'Algorithmen & Datenstrukturen',
    abbreviation: 'DSAL',
    tasks: [
      { id: 'dsal_hash_div_open', name: 'Hashing: Division + Verkettung' },
      { id: 'dsal_hash_div_linear', name: 'Hashing: lineare Sondierung' },
      { id: 'dsal_opt_knapsack', name: 'Rucksackproblem (DP)' },
      { id: 'dsal_opt_lcs', name: 'Längste gemeinsame Teilfolge' },
    ],
  },
  {
    id: 'os',
    name: 'Betriebssysteme',
    abbreviation: 'BUS',
    tasks: [
      { id: 'os_bus_anki', name: 'BUS Quizfragen' },
      { id: 'os_page_table', name: 'Adressübersetzung' },
      { id: 'os_scheduling_wait', name: 'Scheduling: Wartezeit' },
    ],
  },
];

const TASK_LOOKUP: Record<string, { moduleAbbr: string; taskName: string }> = {};
for (const m of MODULES) {
  for (const t of m.tasks) {
    TASK_LOOKUP[t.id] = { moduleAbbr: m.abbreviation, taskName: t.name };
  }
}

interface DuelLobbyProps {
  user: UserProfile | null;
  onDuelStart: (payload: any) => void;
  onDuelWaiting: (key: any) => void;
  onDuelMatched: (duelId: string) => void;
}

export const DuelLobby: React.FC<DuelLobbyProps> = ({
  user,
  onDuelStart,
  onDuelWaiting,
  onDuelMatched,
}) => {
  const { connected, queueCounts, joinQueue, leaveQueue, on, off } = useDuelSocket();
  const [selectedModule, setSelectedModule] = useState(MODULES[0].id);
  const [selectedTask, setSelectedTask] = useState(MODULES[0].tasks[0].id);
  const [selectedLimit, setSelectedLimit] = useState<DuelLimit>(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [inQueue, setInQueue] = useState(false);

  const activeModule = MODULES.find((m) => m.id === selectedModule) || MODULES[0];
  const activeTaskObj =
    activeModule.tasks.find((t) => t.id === selectedTask) || activeModule.tasks[0];

  useEffect(() => {
    const handleStart = (payload: any) => {
      setInQueue(false);
      onDuelStart(payload);
    };
    const handleWaiting = (key: any) => {
      setInQueue(true);
      onDuelWaiting(key);
    };
    const handleMatched = (duelId: string) => {
      onDuelMatched(duelId);
    };

    on('duel:start', handleStart);
    on('queue:waiting', handleWaiting);
    on('queue:matched', handleMatched);

    return () => {
      off('duel:start', handleStart);
      off('queue:waiting', handleWaiting);
      off('queue:matched', handleMatched);
    };
  }, [on, off, onDuelStart, onDuelWaiting, onDuelMatched]);

  const handleJoin = (
    moduleId = selectedModule,
    taskTypeId = selectedTask,
    limit: DuelLimit = selectedLimit,
  ) => {
    if (!user || !connected) return;
    setSelectedModule(moduleId);
    setSelectedTask(taskTypeId);
    setSelectedLimit(limit);
    joinQueue({
      moduleId,
      taskTypeId,
      mode: 'same_task',
      limit,
    });
  };

  const handleLeave = () => {
    leaveQueue();
    setInQueue(false);
  };

  const queueCountFor = (moduleId: string, taskId: string, limit: number) => {
    const key = queueKeyString({
      moduleId,
      taskTypeId: taskId,
      mode: 'same_task',
      limit: limit as DuelLimit,
    });
    return queueCounts[key] || 0;
  };

  // Total waiting players for a task across all limits
  const waitingForTask = (moduleId: string, taskId: string) =>
    DUEL_LIMITS.reduce((sum, lim) => sum + queueCountFor(moduleId, taskId, lim), 0);

  // Total waiting players for a module
  const waitingForModule = (mod: DuelModule) =>
    mod.tasks.reduce((sum, t) => sum + waitingForTask(mod.id, t.id), 0);

  // Only non-empty live queues across all modules (no "0" clutter!)
  const activeQueues = useMemo(() => {
    return Object.entries(queueCounts)
      .filter(([, count]) => count > 0)
      .map(([rawKey, count]) => {
        const parsed = parseQueueKey(rawKey);
        const info = TASK_LOOKUP[parsed.taskTypeId];
        return {
          rawKey,
          count,
          ...parsed,
          moduleAbbr: info?.moduleAbbr || parsed.moduleId.toUpperCase(),
          taskName: info?.taskName || parsed.taskTypeId,
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [queueCounts]);

  const totalWaiting = activeQueues.reduce((sum, q) => sum + q.count, 0);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeModule.tasks;
    return activeModule.tasks.filter((t) => t.name.toLowerCase().includes(q));
  }, [activeModule, searchQuery]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 animate-fadeIn" id="duel-lobby-root">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-theme-primary flex items-center gap-2.5">
            <Swords className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            1v1 Duelle
          </h2>
          <p className="text-theme-muted text-sm mt-1">
            Beide lösen dieselbe Aufgabe in Echtzeit — wer zuerst das Ziel erreicht, gewinnt.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-theme-card border border-theme-border text-theme-secondary">
            <span
              className={`w-2 h-2 rounded-full ${
                connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
              }`}
            />
            {connected ? 'Live verbunden' : 'Offline'}
          </span>
          {totalWaiting > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
              <Users className="w-3.5 h-3.5" />
              {totalWaiting} in Warteschlangen
            </span>
          )}
        </div>
      </div>

      {!user ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-theme-muted">
          Du musst angemeldet sein, um 1v1 Duelle zu spielen.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Module + Task picker */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-5">
            {/* Step 1: Module Tabs */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-theme-muted">
                1. Fach wählen
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
              {MODULES.map((mod) => {
                const isSelected = selectedModule === mod.id;
                const modWaiting = waitingForModule(mod);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    disabled={inQueue}
                    onClick={() => {
                      setSelectedModule(mod.id);
                      setSelectedTask(mod.tasks[0].id);
                      setSearchQuery('');
                    }}
                    className={`relative px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                        : 'bg-theme-card border-theme-border text-theme-primary hover:border-violet-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold font-display text-sm">{mod.abbreviation}</span>
                      {modWaiting > 0 && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {modWaiting}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] block truncate mt-0.5 ${
                        isSelected ? 'text-violet-100' : 'text-theme-muted'
                      }`}
                    >
                      {mod.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Step 2: Task Search + List */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-violet-500" />
                2. Aufgabentyp ({activeModule.tasks.length})
              </span>
              {activeModule.tasks.length > 5 && (
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Aufgabe filtern…"
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-theme-input border border-theme-border text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-violet-500"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredTasks.map((task) => {
                const isSelected = selectedTask === task.id;
                const count = waitingForTask(activeModule.id, task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    disabled={inQueue}
                    onClick={() => setSelectedTask(task.id)}
                    className={`group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-all cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'bg-violet-500/10 border-violet-500/50 text-violet-700 dark:text-violet-300 font-semibold'
                        : 'bg-theme-card border-theme-border text-theme-secondary hover:border-violet-500/35 hover:text-theme-primary'
                    }`}
                  >
                    <span className="truncate">{task.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {count > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          {count} aktiv
                        </span>
                      )}
                      {isSelected && <Check className="w-4 h-4 text-violet-600 dark:text-violet-400" />}
                    </div>
                  </button>
                );
              })}
              {filteredTasks.length === 0 && (
                <div className="col-span-full py-8 text-center text-xs text-theme-muted">
                  Keine Aufgabe passend zu „{searchQuery}“ gefunden.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Match Setup + Start CTA + Active Queues */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
            {/* Match Summary & Start */}
            <div className="glass-panel rounded-2xl p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-theme-muted block mb-3">
                3. Duell starten
              </span>

              {/* Selected Summary */}
              <div className="p-3.5 rounded-xl bg-theme-bg border border-theme-border mb-4">
                <div className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
                  {activeModule.abbreviation} · Gleiche Aufgabe
                </div>
                <div className="text-base font-bold font-display text-theme-primary mt-0.5">
                  {activeTaskObj.name}
                </div>
              </div>

              {/* Limit Segmented Control */}
              <div className="mb-5">
                <label className="text-xs font-semibold text-theme-secondary block mb-2">
                  Gewinngrenze (Aufgaben bis zum Sieg)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DUEL_LIMITS.map((limit) => {
                    const active = selectedLimit === limit;
                    const qCount = queueCountFor(selectedModule, selectedTask, limit);
                    return (
                      <button
                        key={limit}
                        type="button"
                        disabled={inQueue}
                        onClick={() => setSelectedLimit(limit)}
                        className={`py-2.5 px-2 rounded-xl border text-center transition-all cursor-pointer disabled:opacity-60 ${
                          active
                            ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                            : 'bg-theme-card border-theme-border text-theme-secondary hover:border-violet-500/40'
                        }`}
                      >
                        <div className="text-sm font-bold">{limit}</div>
                        <div
                          className={`text-[10px] ${
                            active ? 'text-violet-100' : 'text-theme-muted'
                          }`}
                        >
                          {qCount > 0 ? `${qCount} wartet` : 'Runden'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA */}
              {!inQueue ? (
                <button
                  type="button"
                  onClick={() => handleJoin()}
                  disabled={!connected}
                  className="w-full py-3.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Swords className="w-4 h-4" />
                  Gegner suchen
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-violet-600 dark:text-violet-400 animate-spin shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-theme-primary">
                        Suche Gegner…
                      </div>
                      <div className="text-xs text-theme-muted">
                        {queueCountFor(selectedModule, selectedTask, selectedLimit)} Spieler in dieser Warteschlange
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLeave}
                    className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Suche abbrechen
                  </button>
                </div>
              )}
            </div>

            {/* Active Queues (only non-empty — 1-click join!) */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  Offene Warteschlangen
                </h3>
                <span className="text-[11px] text-theme-muted">
                  {activeQueues.length > 0 ? `${activeQueues.length} offen` : 'Keine aktiv'}
                </span>
              </div>

              {activeQueues.length === 0 ? (
                <p className="text-xs text-theme-muted leading-relaxed">
                  Aktuell wartet noch niemand. Wähle links eine Aufgabe und klicke auf{' '}
                  <strong className="text-theme-secondary">Gegner suchen</strong>, um eine neue Runde zu eröffnen.
                </p>
              ) : (
                <div className="space-y-2">
                  {activeQueues.map((q) => (
                    <div
                      key={q.rawKey}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-theme-card border border-theme-border"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-theme-primary truncate">
                          <span className="text-violet-600 dark:text-violet-400 mr-1.5">
                            {q.moduleAbbr}
                          </span>
                          {q.taskName}
                        </div>
                        <div className="text-[11px] text-theme-muted">
                          Ziel: {q.limit} Aufgaben · {q.count} wartet
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!connected || inQueue}
                        onClick={() => handleJoin(q.moduleId, q.taskTypeId, q.limit)}
                        className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Beitreten
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DuelLobby;
