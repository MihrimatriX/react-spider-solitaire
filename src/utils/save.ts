/** Keeps the game in progress in localStorage, so a refresh or a closed tab doesn't lose it. */
import type { Card, GameState } from "../types/game";
import { makeCard } from "./game";

const GAME_KEY = "spider:game";
/** Stored apart from the game: it changes every second, the game only on a move. */
const TIME_KEY = "spider:time";

export type SavedGame = { game: GameState; history: GameState[]; time: number };

/** Cards are stored as their id, bit-flipped when face down; the rank follows from the id. */
type PackedState = { decks: number[][]; foundation: number[][]; moveCount: number };

const packPiles = (piles: Card[][]): number[][] =>
  piles.map((pile) => pile.map((c) => (c.isDown ? ~c.id : c.id)));

const unpackPiles = (piles: number[][]): Card[][] =>
  piles.map((pile) => pile.map((n) => (n < 0 ? makeCard(~n, true) : makeCard(n, false))));

const pack = ({ decks, foundation, moveCount }: GameState): PackedState => ({
  decks: packPiles(decks),
  foundation: packPiles(foundation),
  moveCount,
});

/** Throws unless the state holds 15 piles and each of the 104 cards exactly once. */
const unpack = (state: PackedState): GameState => {
  const decks = unpackPiles(state.decks);
  const foundation = unpackPiles(state.foundation);
  const ids = [...decks, ...foundation].flat().map((c) => c.id).sort((a, b) => a - b);
  const complete = ids.length === 104 && ids.every((id, i) => id === i);
  if (decks.length !== 15 || !complete || !Number.isInteger(state.moveCount)) {
    throw new Error("Corrupt saved game");
  }
  return { decks, foundation, moveCount: state.moveCount };
};

const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode or storage full: the game just won't survive a refresh */
  }
};

export const saveGame = (game: GameState, history: GameState[]): void =>
  write(GAME_KEY, JSON.stringify([...history, game].map(pack)));

export const saveTime = (seconds: number): void => write(TIME_KEY, String(seconds));

export const clearSavedGame = (): void => {
  try {
    localStorage.removeItem(GAME_KEY);
  } catch {
    /* storage unavailable: nothing was saved either */
  }
};

/** The saved game, or null if there is none or it can't be read. */
export const loadGame = (): SavedGame | null => {
  try {
    const states = (JSON.parse(localStorage.getItem(GAME_KEY) ?? "[]") as PackedState[]).map(unpack);
    const game = states.pop();
    if (!game) return null;
    const time = Number(localStorage.getItem(TIME_KEY));
    return { game, history: states, time: Number.isInteger(time) && time > 0 ? time : 0 };
  } catch {
    return null;
  }
};
