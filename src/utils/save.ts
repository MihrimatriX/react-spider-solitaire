/** Keeps the game in progress in localStorage, so a refresh or a closed tab doesn't lose it. */
import type { Card, GameState, SuitCount } from "../types/game";
import { makeCard } from "./game";

const GAME_KEY = "spider:game";
/** Stored apart from the game: it changes every second, the game only on a move. */
const TIME_KEY = "spider:time";

export type SavedGame = { game: GameState; history: GameState[]; time: number };

/** Cards are stored as their id, bit-flipped when face down; rank and suit follow from the id. */
type PackedState = { suits?: SuitCount; decks: number[][]; foundation: number[][]; moveCount: number };

const packPiles = (piles: Card[][]): number[][] =>
  piles.map((pile) => pile.map((c) => (c.isDown ? ~c.id : c.id)));

const unpackPiles = (piles: number[][], suits: SuitCount): Card[][] =>
  piles.map((pile) => pile.map((n) => makeCard(n < 0 ? ~n : n, n < 0, suits)));

const pack = ({ suits, decks, foundation, moveCount }: GameState): PackedState => ({
  suits,
  decks: packPiles(decks),
  foundation: packPiles(foundation),
  moveCount,
});

/** Throws unless the state holds 15 piles and each of the 104 cards exactly once. */
const unpack = (state: PackedState): GameState => {
  const { suits = 1, moveCount } = state;
  const decks = unpackPiles(state.decks, suits);
  const foundation = unpackPiles(state.foundation, suits);
  const ids = [...decks, ...foundation].flat().map((c) => c.id).sort((a, b) => a - b);
  const complete = ids.length === 104 && ids.every((id, i) => id === i);
  if (decks.length !== 15 || !complete || ![1, 2, 4].includes(suits) || !Number.isInteger(moveCount)) {
    throw new Error("Corrupt saved game");
  }
  return { suits, decks, foundation, moveCount };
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
