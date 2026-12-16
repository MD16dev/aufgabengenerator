import React, { useEffect, useState, useRef } from 'react';
import { MathRenderer, LatexTextRenderer } from './MathRenderer';
import { GraphRenderer } from './GraphRenderer';
import { TreeRenderer } from './TreeRenderer';
import { QamConstellationRenderer } from './QamConstellationRenderer';
import { CheckCircle2, XCircle, ArrowRight, Swords, Trophy, Flag, Clock, Zap } from 'lucide-react';
import { useDuelSocket } from '../hooks/useDuelSocket';
import type { DuelStartPayload, DuelTask, DuelScore, DuelFinished } from '../hooks/useDuelSocket';
import type { UserProfile } from '../types';

/** Returns the per-module Elo value for a user based on the duel's module. */
function getEloForModule(user: UserProfile, moduleId: string): number {
  switch (moduleId) {
    case 'lin_alg': return user.eloLinAlg;
    case 'os': return user.eloOs;
    case 'formal_sys': return user.eloFormalSys;
    case 'algo_struct': return user.eloAlgoStruct;
    default: return user.elo;
  }
}

interface DuelRunnerProps {
  user: UserProfile | null;
  startPayload: DuelStartPayload;
  onExit: () => void;
  onDuelFinished?: () => void;
}

export const DuelRunner: React.FC<DuelRunnerProps> = ({
  user,
  startPayload,
  onExit,
  onDuelFinished,
}) => {
  const { submitAnswer, forfeitDuel, syncDuel, on, off } = useDuelSocket();
  const [countdown, setCountdown] = useState<number | null>(3);
  const [task, setTask] = useState<DuelTask | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect' | 'opponent_scored'>('idle');
  const [cooldown, setCooldown] = useState<number>(0);
  const [scores, setScores] = useState<DuelScore[]>([]);
  const [finished, setFinished] = useState<DuelFinished | null>(null);
  const [confirmForfeit, setConfirmForfeit] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleCountdown = (n: number) => {
      setCountdown(n);
      if (n === 0) {
        setTimeout(() => setCountdown(null), 500);
      }
    };
    const handleTask = (t: DuelTask) => {
      setCountdown(null);
      setTask(t);
      setUserAnswer('');
      setStatus('idle');
      setCooldown(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    };
    const handleScore = (payload: { scores: DuelScore[]; lastScorerId?: string }) => {
      setScores(payload.scores);
      if (payload.lastScorerId && payload.lastScorerId === startPayload.opponent.userId) {
        setStatus('opponent_scored');
      }
    };
    const handleFinished = (f: DuelFinished) => {
      setCountdown(null);
      setFinished(f);
      onDuelFinished?.();
    };
    const handleAnswerResult = (r: { correct: boolean; cooldownSec?: number }) => {
      if (r.correct) {
        setStatus('correct');
        setUserAnswer('');
        setCooldown(0);
      } else {
        setStatus('incorrect');
        setCooldown(r.cooldownSec ?? 3);
        setTimeout(() => {
          setStatus((prev) => (prev === 'incorrect' ? 'idle' : prev));
        }, 900);
      }
    };

    on('duel:countdown', handleCountdown);
    on('duel:task', handleTask);
    on('duel:score', handleScore);
    on('duel:finished', handleFinished);
    on('duel:answer_result', handleAnswerResult);

    // Sync current state in case the countdown or first task was emitted before mount
    syncDuel();

    return () => {
      off('duel:countdown', handleCountdown);
      off('duel:task', handleTask);
      off('duel:score', handleScore);
      off('duel:finished', handleFinished);
      off('duel:answer_result', handleAnswerResult);
    };
  }, [on, off, syncDuel, startPayload.opponent.userId, onDuelFinished]);

  // Cooldown timer: counts down every second after a wrong answer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || userAnswer.trim() === '' || status === 'correct' || status === 'opponent_scored' || finished || cooldown > 0) {
      return;
    }
    submitAnswer(userAnswer);
  };

  const handleChoiceSubmit = (choiceId: string) => {
    if (!task || status === 'correct' || status === 'opponent_scored' || finished || cooldown > 0) return;
    submitAnswer(choiceId);
  };

  const handleForfeit = () => {
    forfeitDuel();
    setConfirmForfeit(false);
  };

  const opponentScoreObj = scores.find((s) => s.userId === startPayload.opponent.userId);
  const myScoreObj = scores.find((s) => s.userId !== startPayload.opponent.userId);
  const myEloDisplay = startPayload.selfElo ?? (user ? getEloForModule(user, startPayload.moduleId) : null);

  if (finished) {
    const myUserId =
      user?.id ??
      Object.keys(finished.eloChanges).find((k) => k !== startPayload.opponent.userId) ??
      '';
    const iWon = finished.winnerId === myUserId;
    const myEloChange = finished.eloChanges[myUserId] ?? 0;
    const myEloBefore = finished.eloBefore?.[myUserId];
    const myEloAfter = finished.eloAfter?.[myUserId];
    const myFinalScore = finished.finalScores?.[myUserId] ?? myScoreObj?.score ?? 0;
    const oppFinalScore = finished.finalScores?.[startPayload.opponent.userId] ?? opponentScoreObj?.score ?? 0;

    return (
      <div className="w-full max-w-2xl mx-auto px-4 py-10 animate-fadeIn text-center">
        <div className={`glass-panel rounded-2xl p-8 border ${iWon ? 'border-emerald-500/40' : 'border-rose-500/40'}`}>
          <Trophy className={`w-16 h-16 mx-auto mb-4 ${iWon ? 'text-emerald-500' : 'text-rose-500'}`} />
          <h2 className="text-3xl font-extrabold font-display text-theme-primary mb-2">
            {iWon ? 'Du hast gewonnen!' : 'Du hast verloren'}
          </h2>
          <p className="text-theme-secondary mb-2">
            {finished.winnerUsername} schlägt {finished.loserUsername}
            {finished.forfeited ? ' (durch Aufgabe)' : ''}
          </p>
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-theme-card border border-theme-border text-sm font-bold text-theme-primary mb-5 tabular-nums">
            <span>Endstand: {myFinalScore} : {oppFinalScore}</span>
          </div>

          <div className="mb-6">
            <span
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border tabular-nums ${
                myEloChange >= 0
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
              }`}
            >
              Elo:{' '}
              {myEloBefore !== undefined && myEloAfter !== undefined
                ? `${myEloBefore} → ${myEloAfter} (${myEloChange >= 0 ? '+' : ''}${myEloChange})`
                : `${myEloChange >= 0 ? '+' : ''}${myEloChange}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="px-6 py-3 rounded-xl bg-violet-600 text-white font-bold hover:bg-violet-500 transition-all cursor-pointer"
          >
            Zurück zur Lobby
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6 animate-fadeIn">
      {/* Score header */}
      <div className="glass-panel rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="text-center flex-1">
            <div className="text-xs font-bold text-theme-muted uppercase">
              {user?.username || 'Du'}
            </div>
            <div className="text-3xl font-extrabold font-display text-purple-600 dark:text-purple-400 tabular-nums">
              {myScoreObj?.score ?? 0}
            </div>
            <div className="text-xs text-theme-muted font-semibold mt-0.5 tabular-nums">
              {myEloDisplay !== null ? `Elo ${myEloDisplay}` : ''}
            </div>
          </div>
          <div className="text-center px-4">
            <Swords className="w-6 h-6 text-theme-muted mx-auto mb-1" />
            <span className="text-xs font-bold text-theme-muted">First to {startPayload.limit}</span>
          </div>
          <div className="text-center flex-1">
            <div className="text-xs font-bold text-theme-muted uppercase">{startPayload.opponent.username}</div>
            <div className="text-3xl font-extrabold font-display text-indigo-600 dark:text-indigo-400 tabular-nums">
              {opponentScoreObj?.score ?? 0}
            </div>
            <div className="text-xs text-theme-muted font-semibold mt-0.5 tabular-nums">
              Elo {startPayload.opponent.elo}
            </div>
          </div>
        </div>
      </div>

      {/* Countdown overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="text-center">
            <div className="text-8xl font-extrabold font-display text-white animate-pulse">
              {countdown === 0 ? 'GO!' : countdown}
            </div>
            <p className="text-white/80 mt-4 font-bold">Das Duell beginnt…</p>
          </div>
        </div>
      )}

      {/* Active Task */}
      {task && countdown === null && (
        <div className="glass-panel rounded-2xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold font-display text-theme-primary flex items-center gap-2">
              <Swords className="w-5 h-5 text-purple-600 dark:text-purple-400" /> Aufgabe
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/20">
              Live-Duell
            </span>
          </div>

          {task.task.prompt && (
            <div className="text-theme-primary text-base md:text-lg font-semibold mb-4 leading-snug">
              <LatexTextRenderer text={task.task.prompt} />
            </div>
          )}

          {task.task.mathQuery && (
            <div className="bg-theme-input rounded-2xl p-5 mb-4 overflow-x-auto text-center">
              <MathRenderer math={task.task.mathQuery} block />
            </div>
          )}

          {task.task.renderMode === 'tree' && task.task.tree && (
            <div className="my-4 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto flex justify-center">
              <TreeRenderer tree={task.task.tree} />
            </div>
          )}

          {task.task.graph && (
            <div className="my-4 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto flex justify-center">
              <GraphRenderer graph={task.task.graph} />
            </div>
          )}

          {task.task.qamConstellation && (
            <div className="my-4 p-4 bg-theme-card border border-theme-border rounded-2xl overflow-x-auto flex justify-center">
              <QamConstellationRenderer constellation={task.task.qamConstellation} />
            </div>
          )}

          {task.task.choices && task.task.choices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-2">
              {task.task.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleChoiceSubmit(choice.id)}
                  disabled={status === 'correct' || status === 'opponent_scored' || cooldown > 0}
                  className="p-3.5 rounded-xl border border-theme-border bg-theme-card text-theme-primary font-semibold hover:border-violet-500/50 transition-all disabled:opacity-50 cursor-pointer text-left"
                >
                  {choice.tree ? (
                    <TreeRenderer tree={choice.tree} />
                  ) : (
                    <LatexTextRenderer text={choice.caption ?? choice.id} />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                autoComplete="off"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder={task.task.inputHint || 'Antwort eingeben…'}
                disabled={status === 'correct' || status === 'opponent_scored' || cooldown > 0}
                className="flex-1 px-4 py-3 rounded-xl border border-theme-border bg-theme-input text-theme-primary font-semibold focus:outline-none focus:border-violet-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={
                  status === 'correct' ||
                  status === 'opponent_scored' ||
                  userAnswer.trim() === '' ||
                  cooldown > 0
                }
                className="px-5 py-3 rounded-xl bg-violet-600 text-white font-bold hover:bg-violet-500 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {task.task.inputHint && !task.task.choices?.length && (
            <p className="text-xs text-theme-muted mt-2">
              <LatexTextRenderer text={task.task.inputHint} />
            </p>
          )}

          {status === 'correct' && (
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold mt-3 animate-fadeIn">
              <CheckCircle2 className="w-5 h-5" /> Richtig! +1 Punkt – nächste Aufgabe…
            </div>
          )}
          {status === 'opponent_scored' && (
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold mt-3 animate-fadeIn">
              <Zap className="w-5 h-5" /> {startPayload.opponent.username} war schneller! Nächste Aufgabe…
            </div>
          )}
          {status === 'incorrect' && (
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold mt-3 animate-fadeIn">
              <XCircle className="w-5 h-5" /> Falsch – versuch&apos;s gleich nochmal!
            </div>
          )}
          {cooldown > 0 && (
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 font-bold mt-2 text-sm animate-fadeIn">
              <Clock className="w-4 h-4" /> {cooldown}s Sperre nach falscher Antwort
            </div>
          )}
        </div>
      )}

      {!task && countdown === null && (
        <div className="text-center text-theme-muted py-10">Warte auf die erste Aufgabe…</div>
      )}

      {confirmForfeit ? (
        <div className="mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
          <span className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            Wirklich aufgeben? Das zählt als Niederlage (Elo-Verlust).
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmForfeit(false)}
              className="px-3.5 py-2 rounded-lg bg-theme-card border border-theme-border text-xs font-semibold text-theme-primary cursor-pointer"
            >
              Weiterspielen
            </button>
            <button
              type="button"
              onClick={handleForfeit}
              className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              Ja, aufgeben
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmForfeit(true)}
          className="mt-4 w-full py-3 rounded-xl bg-theme-card border border-theme-border text-theme-secondary font-bold hover:border-rose-500/40 hover:text-rose-600 dark:hover:text-rose-400 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Flag className="w-4 h-4" /> Duell aufgeben
        </button>
      )}
    </div>
  );
};

export default DuelRunner;
