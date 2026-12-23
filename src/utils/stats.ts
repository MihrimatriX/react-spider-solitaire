/** Wins, streaks and records per difficulty, kept in localStorage. */
import type { SuitCount } from "../types/game";

const KEY = "spider:stats";

export type Stats = {
  played: number;
  won: number;
  streak: number;
  bestStreak: number;
  /** Seconds; 0 until the first win. */
  bestTime: number;
  bestScore: number;
};

const EMPTY: Stats = { played: 0, won: 0, streak: 0, bestStreak: 0, bestTime: 0, bestScore: 0 };

type AllStats = Record<SuitCount, Stats>;

export const loadStats = (): AllStats => {
  let saved: Partial<Record<SuitCount, Partial<Stats>>> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    /* unreadable: start over */
  }
  const read = (suits: SuitCount): Stats => {
    const stats = { ...EMPTY };
    for (const key of Object.keys(EMPTY) as (keyof Stats)[]) {
      const value = saved[suits]?.[key];
      if (Number.isInteger(value) && value! >= 0) stats[key] = value!;
    }
    return stats;
  };
  return { 1: read(1), 2: read(2), 4: read(4) };
};

const update = (suits: SuitCount, change: (stats: Stats) => Stats): Stats => {
  const all = loadStats();
  all[suits] = change(all[suits]);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode or storage full: this game just isn't counted */
  }
  return all[suits];
};

export type WinSummary = {
  time: number;
  moves: number;
  score: number;
  streak: number;
  newBestTime: boolean;
  newBestScore: boolean;
};

export const recordWin = (suits: SuitCount, time: number, moves: number, score: number): WinSummary => {
  const before = loadStats()[suits];
  // The first win sets the records; only later ones can beat them.
  const newBestTime = before.won > 0 && time < before.bestTime;
  const newBestScore = before.won > 0 && score > before.bestScore;
  const { streak } = update(suits, (s) => ({
    played: s.played + 1,
    won: s.won + 1,
    streak: s.streak + 1,
    bestStreak: Math.max(s.bestStreak, s.streak + 1),
    bestTime: s.won === 0 || newBestTime ? time : s.bestTime,
    bestScore: s.won === 0 || newBestScore ? score : s.bestScore,
  }));
  return { time, moves, score, streak, newBestTime, newBestScore };
};

/** A game with moves in it was given up for a new one. */
export const recordLoss = (suits: SuitCount): void => {
  update(suits, (s) => ({ ...s, played: s.played + 1, streak: 0 }));
};
