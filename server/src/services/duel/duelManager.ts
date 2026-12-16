import { Server, Socket } from 'socket.io';
import { prisma } from '../../utils/db';
import { getTaskGenerator } from '../math/registry';
import { TaskData } from '../math/types';
import {
  DuelMode,
  DuelLimit,
  QueueKey,
  QueuePlayer,
  QueueCounts,
  queueKeyString,
  parseQueueKey,
  eloFieldForModule,
} from './types';
import { computeElo } from './elo';

const WRONG_ANSWER_COOLDOWN_MS = 3000;

/**
 * In-memory state for the duel system. The queue is ephemeral (live players
 * only); active duels hold the shared task state until finished.
 */

interface DuelPlayerState {
  userId: string;
  username: string;
  socketId: string;
  score: number;
  eloBefore: number;
  cooldownUntil: number;
}

interface ActiveDuel {
  id: string;
  key: QueueKey;
  players: DuelPlayerState[];
  currentRound: {
    roundId: string;
    taskData: TaskData;
    solved: boolean;
  } | null;
  status: 'countdown' | 'active' | 'finished';
  countdownValue: number | null;
  countdownTimer?: ReturnType<typeof setInterval>;
  nextRoundTimer?: ReturnType<typeof setTimeout>;
}

// queueKeyString -> list of waiting players
const queues = new Map<string, QueuePlayer[]>();
// socketId -> queueKeyString (so a disconnect can remove the player)
const socketToQueue = new Map<string, string>();
// duelId -> ActiveDuel
const activeDuels = new Map<string, ActiveDuel>();
// socketId -> duelId
const socketToDuel = new Map<string, string>();

let io: Server | null = null;

export function initDuelManager(server: Server) {
  io = server;
}

function normalizeInput(input: string): string {
  return input.replace(/\s+/g, '').replace(',', '.').toLowerCase();
}

function parseNumericValue(raw: string): number | null {
  const s = normalizeInput(raw);
  const frac = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
    return null;
  }
  if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) {
    const val = Number(s);
    return Number.isFinite(val) ? val : null;
  }
  return null;
}

function parseNumberList(raw: string): number[] | null {
  const trimmed = raw
    .trim()
    .replace(/^\((.*)\)$/, '$1')
    .replace(/^\[(.*)\]$/, '$1')
    .trim();
  if (!trimmed.includes(',')) return null;
  const parts = trimmed.split(',').map((p) => p.trim());
  if (parts.some((p) => !/^[+-]?\d+(?:\.\d+)?$/.test(p))) return null;
  const nums = parts.map(Number);
  return nums.every((n) => Number.isFinite(n)) ? nums : null;
}

/**
 * Forgiving answer equivalence check shared with GenericTaskRunner logic
 * (handles whitespace, case, German decimal commas, fractions, and vector lists).
 */
export function isDuelAnswerEquivalent(userInput: string, expectedAnswer: string): boolean {
  if (normalizeInput(userInput) === normalizeInput(expectedAnswer)) return true;

  const numUser = parseNumericValue(userInput);
  const numExpected = parseNumericValue(expectedAnswer);
  if (numUser !== null && numExpected !== null) {
    return Math.abs(numUser - numExpected) < 1e-6;
  }

  const listUser = parseNumberList(userInput);
  const listExpected = parseNumberList(expectedAnswer);
  if (listUser && listExpected && listUser.length === listExpected.length) {
    return listUser.every((v, i) => Math.abs(v - listExpected[i]) < 1e-6);
  }

  return false;
}

/**
 * Strip secret fields (answer & explanation) before sending a task to duel clients.
 */
export function sanitizeTaskForClient(taskData: TaskData) {
  return {
    type: taskData.type,
    mathQuery: taskData.mathQuery,
    prompt: taskData.prompt,
    inputHint: taskData.inputHint,
    renderMode: taskData.renderMode,
    tree: taskData.tree,
    choices: taskData.choices,
    graph: taskData.graph,
    lineCode: taskData.lineCode,
    qamConstellation: taskData.qamConstellation,
  };
}

function broadcastQueueCounts() {
  if (!io) return;
  const counts: QueueCounts = {};
  for (const [key, players] of queues.entries()) {
    counts[key] = players.length;
  }
  io.emit('queue:update', counts);
}

function getQueue(key: QueueKey): QueuePlayer[] {
  const k = queueKeyString(key);
  if (!queues.has(k)) queues.set(k, []);
  return queues.get(k)!;
}

/**
 * Add a player to a queue. Returns true if a match was found and the duel
 * started (the player is then removed from the queue).
 */
export async function joinQueue(
  socket: Socket,
  key: QueueKey,
  user: { userId: string; username: string; elo: number }
): Promise<{ matched: boolean; duelId?: string }> {
  const k = queueKeyString(key);
  const queue = getQueue(key);

  // Remove this player from any other queue first
  leaveAllQueues(socket.id);

  const player: QueuePlayer = {
    userId: user.userId,
    username: user.username,
    socketId: socket.id,
    elo: user.elo,
    joinedAt: Date.now(),
  };

  // Try to find an opponent (closest Elo, not the same user)
  queue.sort((a, b) => Math.abs(a.elo - user.elo) - Math.abs(b.elo - user.elo));
  const opponentIndex = queue.findIndex((p) => p.userId !== user.userId);
  if (opponentIndex >= 0) {
    const opponent = queue.splice(opponentIndex, 1)[0];
    socketToQueue.delete(opponent.socketId);
    const duel = await createDuel(key, player, opponent);
    broadcastQueueCounts();
    return { matched: true, duelId: duel.id };
  }

  queue.push(player);
  socketToQueue.set(socket.id, k);
  broadcastQueueCounts();
  return { matched: false };
}

/** Remove a player from all queues (e.g. on disconnect or cancel). */
export function leaveAllQueues(socketId: string): boolean {
  const k = socketToQueue.get(socketId);
  if (!k) return false;
  const queue = queues.get(k);
  if (queue) {
    const idx = queue.findIndex((p) => p.socketId === socketId);
    if (idx >= 0) queue.splice(idx, 1);
  }
  socketToQueue.delete(socketId);
  broadcastQueueCounts();
  return true;
}

async function createDuel(key: QueueKey, p1: QueuePlayer, p2: QueuePlayer): Promise<ActiveDuel> {
  const duel = await prisma.duel.create({
    data: {
      mode: key.mode,
      moduleId: key.moduleId,
      taskTypeId: key.taskTypeId,
      limit: key.limit,
      status: 'pending',
      participants: {
        create: [
          { userId: p1.userId, eloBefore: p1.elo },
          { userId: p2.userId, eloBefore: p2.elo },
        ],
      },
    },
    include: { participants: true },
  });

  // Match participants by userId (never rely on DB return order!)
  const byUserId = new Map<string, QueuePlayer>([
    [p1.userId, p1],
    [p2.userId, p2],
  ]);

  const players: DuelPlayerState[] = duel.participants.map((part) => {
    const qp = byUserId.get(part.userId)!;
    return {
      userId: part.userId,
      username: qp.username,
      socketId: qp.socketId,
      score: 0,
      eloBefore: part.eloBefore,
      cooldownUntil: 0,
    };
  });

  const active: ActiveDuel = {
    id: duel.id,
    key,
    players,
    currentRound: null,
    status: 'countdown',
    countdownValue: 3,
  };

  activeDuels.set(duel.id, active);
  socketToDuel.set(p1.socketId, duel.id);
  socketToDuel.set(p2.socketId, duel.id);

  // Notify both players
  const basePayload = {
    duelId: duel.id,
    mode: key.mode,
    moduleId: key.moduleId,
    taskTypeId: key.taskTypeId,
    limit: key.limit,
  };
  io?.to(p1.socketId).emit('duel:start', {
    ...basePayload,
    selfElo: p1.elo,
    opponent: { userId: p2.userId, username: p2.username, elo: p2.elo },
  });
  io?.to(p2.socketId).emit('duel:start', {
    ...basePayload,
    selfElo: p2.elo,
    opponent: { userId: p1.userId, username: p1.username, elo: p1.elo },
  });

  // Small delay so clients finish mounting DuelRunner before the first tick
  setTimeout(() => {
    if (active.status === 'countdown') {
      startCountdown(active);
    }
  }, 200);

  return active;
}

function startCountdown(duel: ActiveDuel) {
  let count = 3;
  duel.countdownValue = count;
  io?.to(duel.players.map((p) => p.socketId)).emit('duel:countdown', count);
  duel.countdownTimer = setInterval(async () => {
    if (duel.status !== 'countdown') {
      if (duel.countdownTimer) clearInterval(duel.countdownTimer);
      return;
    }
    count -= 1;
    duel.countdownValue = count;
    if (count > 0) {
      io?.to(duel.players.map((p) => p.socketId)).emit('duel:countdown', count);
    } else {
      if (duel.countdownTimer) clearInterval(duel.countdownTimer);
      duel.countdownTimer = undefined;
      duel.countdownValue = null;
      duel.status = 'active';
      await prisma.duel.update({ where: { id: duel.id }, data: { status: 'active' } });
      io?.to(duel.players.map((p) => p.socketId)).emit('duel:countdown', 0); // GO!
      await nextRound(duel);
    }
  }, 1000);
}

async function nextRound(duel: ActiveDuel) {
  if (duel.status !== 'active') return;
  const generator = getTaskGenerator(duel.key.taskTypeId);
  if (!generator) return;
  const taskData: TaskData = await generator();
  const round = await prisma.duelRound.create({
    data: {
      duelId: duel.id,
      taskType: duel.key.taskTypeId,
      taskData: JSON.stringify(taskData),
    },
  });
  // Clear cooldowns for the new round
  for (const p of duel.players) {
    p.cooldownUntil = 0;
  }
  duel.currentRound = { roundId: round.id, taskData, solved: false };
  io?.to(duel.players.map((p) => p.socketId)).emit('duel:task', {
    roundId: round.id,
    task: sanitizeTaskForClient(taskData),
  });
}

/**
 * Sync the current duel state to a newly mounted DuelRunner client so it never
 * misses the initial countdown, task, or scores.
 */
export function syncDuel(socketId: string): void {
  const duelId = socketToDuel.get(socketId);
  if (!duelId) return;
  const duel = activeDuels.get(duelId);
  if (!duel || duel.status === 'finished') return;

  io?.to(socketId).emit('duel:score', {
    scores: duel.players.map((p) => ({ userId: p.userId, username: p.username, score: p.score })),
  });

  if (duel.status === 'countdown' && duel.countdownValue !== null) {
    io?.to(socketId).emit('duel:countdown', duel.countdownValue);
  } else if (duel.status === 'active' && duel.currentRound && !duel.currentRound.solved) {
    io?.to(socketId).emit('duel:task', {
      roundId: duel.currentRound.roundId,
      task: sanitizeTaskForClient(duel.currentRound.taskData),
    });
  }
}

/**
 * Handle a player submitting an answer. If correct, increments their score
 * and checks win conditions.
 */
export async function submitAnswer(
  socketId: string,
  answer: string
): Promise<void> {
  const duelId = socketToDuel.get(socketId);
  if (!duelId) return;
  const duel = activeDuels.get(duelId);
  if (!duel || duel.status !== 'active' || !duel.currentRound || duel.currentRound.solved) return;

  const player = duel.players.find((p) => p.socketId === socketId);
  if (!player) return;

  // Enforce server-side cooldown after a wrong answer
  const now = Date.now();
  if (now < player.cooldownUntil) {
    const remainingSec = Math.ceil((player.cooldownUntil - now) / 1000);
    io?.to(socketId).emit('duel:answer_result', { correct: false, cooldownSec: remainingSec });
    return;
  }

  const isCorrect = isDuelAnswerEquivalent(answer, duel.currentRound.taskData.answer);

  if (!isCorrect) {
    player.cooldownUntil = now + WRONG_ANSWER_COOLDOWN_MS;
    io?.to(socketId).emit('duel:answer_result', {
      correct: false,
      cooldownSec: Math.ceil(WRONG_ANSWER_COOLDOWN_MS / 1000),
    });
    return;
  }

  // Lock this round immediately so the opponent cannot also score on it
  duel.currentRound.solved = true;
  player.score += 1;

  io?.to(socketId).emit('duel:answer_result', { correct: true });
  io?.to(duel.players.map((p) => p.socketId)).emit('duel:score', {
    scores: duel.players.map((p) => ({ userId: p.userId, username: p.username, score: p.score })),
    lastScorerId: player.userId,
    lastScorerUsername: player.username,
  });

  // Win condition: first player to reach `limit` points wins
  const [a, b] = duel.players;
  if (a.score >= duel.key.limit || b.score >= duel.key.limit) {
    const winner = a.score >= b.score ? a : b;
    const loser = winner === a ? b : a;
    await finishDuel(duel, winner, loser, false);
    return;
  }

  // Short pause so both players see who scored before the next task loads
  duel.nextRoundTimer = setTimeout(() => {
    nextRound(duel).catch((err) => console.error('Failed to advance duel round:', err));
  }, 750);
}

async function finishDuel(
  duel: ActiveDuel,
  winner: DuelPlayerState,
  loser: DuelPlayerState,
  forfeited: boolean
) {
  if (duel.status === 'finished') return;
  duel.status = 'finished';

  if (duel.countdownTimer) {
    clearInterval(duel.countdownTimer);
    duel.countdownTimer = undefined;
  }
  if (duel.nextRoundTimer) {
    clearTimeout(duel.nextRoundTimer);
    duel.nextRoundTimer = undefined;
  }

  const { winnerElo, loserElo } = computeElo(winner.eloBefore, loser.eloBefore);
  const winnerDelta = winnerElo - winner.eloBefore;
  const loserDelta = loserElo - loser.eloBefore;

  const eloField = eloFieldForModule(duel.key.moduleId);
  const winnerUserUpdate =
    eloField === 'elo'
      ? { elo: winnerElo, duelWins: { increment: 1 } }
      : { [eloField]: winnerElo, elo: { increment: winnerDelta }, duelWins: { increment: 1 } };
  const loserUserUpdate =
    eloField === 'elo'
      ? { elo: loserElo, duelLosses: { increment: 1 } }
      : { [eloField]: loserElo, elo: { increment: loserDelta }, duelLosses: { increment: 1 } };

  await prisma.$transaction([
    prisma.duel.update({
      where: { id: duel.id },
      data: {
        status: 'finished',
        winnerId: winner.userId,
        loserId: loser.userId,
        finishedAt: new Date(),
      },
    }),
    prisma.duelParticipant.updateMany({
      where: { duelId: duel.id, userId: winner.userId },
      data: { score: winner.score, eloAfter: winnerElo },
    }),
    prisma.duelParticipant.updateMany({
      where: { duelId: duel.id, userId: loser.userId },
      data: { score: loser.score, eloAfter: loserElo },
    }),
    prisma.user.update({
      where: { id: winner.userId },
      data: winnerUserUpdate as any,
    }),
    prisma.user.update({
      where: { id: loser.userId },
      data: loserUserUpdate as any,
    }),
  ]);

  io?.to(duel.players.map((p) => p.socketId)).emit('duel:finished', {
    winnerId: winner.userId,
    winnerUsername: winner.username,
    loserId: loser.userId,
    loserUsername: loser.username,
    forfeited,
    finalScores: {
      [winner.userId]: winner.score,
      [loser.userId]: loser.score,
    },
    eloBefore: {
      [winner.userId]: winner.eloBefore,
      [loser.userId]: loser.eloBefore,
    },
    eloAfter: {
      [winner.userId]: winnerElo,
      [loser.userId]: loserElo,
    },
    eloChanges: {
      [winner.userId]: winnerDelta,
      [loser.userId]: loserDelta,
    },
  });

  cleanupDuel(duel.id);
}

function cleanupDuel(duelId: string) {
  const duel = activeDuels.get(duelId);
  if (duel) {
    if (duel.countdownTimer) clearInterval(duel.countdownTimer);
    if (duel.nextRoundTimer) clearTimeout(duel.nextRoundTimer);
    for (const p of duel.players) socketToDuel.delete(p.socketId);
  }
  activeDuels.delete(duelId);
}

/** Handle explicit forfeit ("Duell aufgeben"). */
export async function forfeitDuel(socketId: string): Promise<void> {
  const duelId = socketToDuel.get(socketId);
  if (!duelId) return;
  const duel = activeDuels.get(duelId);
  if (!duel || duel.status === 'finished') return;

  const quitter = duel.players.find((p) => p.socketId === socketId);
  const opponent = duel.players.find((p) => p.socketId !== socketId);
  if (quitter && opponent) {
    await finishDuel(duel, opponent, quitter, true);
  }
}

/** Handle a disconnect: leave queues and forfeit any active duel. */
export async function handleDisconnect(socketId: string) {
  leaveAllQueues(socketId);
  await forfeitDuel(socketId);
}

/** Get current queue counts (for initial client sync). */
export function getQueueCounts(): QueueCounts {
  const counts: QueueCounts = {};
  for (const [key, players] of queues.entries()) {
    counts[key] = players.length;
  }
  return counts;
}

export { parseQueueKey, queueKeyString };
export type { DuelMode, DuelLimit, QueueKey };
