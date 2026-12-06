import type { Card, CardRank } from "../types/game";

const RANKS: CardRank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

/** In-place Fisher–Yates. */
const shuffle = <T>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const initiateGame = (): Card[][] => {
  // Eight copies of each rank (single-suit Spider).
  const cards = shuffle(
    Array.from({ length: 104 }, (_, id): Card => ({ id, rank: RANKS[id % 13], isDown: true })),
  );

  // Columns 0-3 get 6 cards, 4-9 get 5, then five stock piles of 10.
  const decks: Card[][] = [];
  for (let i = 0, at = 0; i < 15; i++) {
    const size = i < 4 ? 6 : i < 10 ? 5 : 10;
    decks.push(cards.slice(at, (at += size)));
  }
  for (let i = 0; i < 10; i++) {
    decks[i][decks[i].length - 1].isDown = false;
  }

  return decks;
};

export const getRank = (rank: string): number => RANKS.indexOf(rank as CardRank) + 1;

export const isValidMove = (
  selectedCard: Card,
  targetCard: Card | null,
): boolean => {
  if (selectedCard.isDown) return false;
  if (!targetCard) return true;
  if (targetCard.isDown) return false;
  const selectedRank = getRank(selectedCard.rank);
  const targetRank = getRank(targetCard.rank);
  return selectedRank === targetRank - 1;
};

/** A K→A run at the bottom of a column; startIndex is its index within the column. */
export type CompletedSetResult = { startIndex: number; cards: Card[] };

/** Runs are cleared the moment they form (see `settle`), so one can only be a column's bottom 13 cards. */
export const checkCompletedSet = (deck: Card[]): CompletedSetResult | null => {
  const startIndex = deck.length - 13;
  if (startIndex < 0 || getRank(deck[startIndex].rank) !== 13) return null;
  if (!isValidDescendingRun(deck, startIndex)) return null;
  return { startIndex, cards: deck.slice(startIndex) };
};

/** True if from `start` through the bottom of the column is face-up and strictly descending (single-suit Spider). */
export const isValidDescendingRun = (deck: Card[], start: number): boolean => {
  if (start < 0 || start >= deck.length) return false;
  if (deck[start].isDown) return false;
  for (let i = start; i < deck.length - 1; i++) {
    if (deck[i + 1].isDown) return false;
    if (getRank(deck[i].rank) !== getRank(deck[i + 1].rank) + 1) return false;
  }
  return true;
};

export const flipNewlyExposedCards = (decks: Card[][]): void => {
  for (let i = 0; i < 10; i++) {
    const col = decks[i];
    if (col.length > 0 && col[col.length - 1].isDown) {
      col[col.length - 1] = { ...col[col.length - 1], isDown: false };
    }
  }
};

/** Removes every K→A run from the tableau (mutates `decks`) and returns the removed runs. */
export const removeCompletedSetsFromTableau = (decks: Card[][]): Card[][] => {
  const runs: Card[][] = [];
  for (const deck of decks.slice(0, 10)) {
    const result = checkCompletedSet(deck);
    if (result) runs.push(deck.splice(result.startIndex));
  }
  return runs;
};

export const tableauHasEmptyColumn = (decks: Card[][]): boolean =>
  decks.slice(0, 10).some((col) => (col?.length ?? 0) === 0);

/**
 * Spider: a stock row may not be dealt while a tableau column is empty.
 * Shared by dealStockRow, the stock UI ("blocked" state) and the hint engine.
 */
export const isDealBlocked = (decks: Card[][]): boolean => {
  // With fewer than 10 tableau cards the empty columns can never all be filled,
  // so the strict rule would lock the game forever: allow the deal then.
  const tableauCards = decks.slice(0, 10).reduce((n, col) => n + (col?.length ?? 0), 0);
  return tableauCards >= 10 && tableauHasEmptyColumn(decks);
};

/** New decks plus any K→A runs the move cleared. */
export type MoveResult = { decks: Card[][]; runs: Card[][] };

/** Flip exposed tops and clear K→A runs until the tableau is stable (mutates `next`). */
const settle = (next: Card[][]): MoveResult => {
  const runs: Card[][] = [];
  flipNewlyExposedCards(next);
  for (let step; (step = removeCompletedSetsFromTableau(next)).length > 0; ) {
    runs.push(...step);
    flipNewlyExposedCards(next);
  }
  return { decks: next, runs };
};

/** Move the run starting at `start` in column `from` onto column `to`; null if illegal. */
export const moveStack = (
  decks: Card[][],
  from: number,
  start: number,
  to: number,
): MoveResult | null => {
  if (from === to || to < 0 || to > 9) return null;
  const src = decks[from] ?? [];
  const dst = decks[to] ?? [];
  if (!isValidDescendingRun(src, start)) return null;
  if (!isValidMove(src[start], dst.length ? dst[dst.length - 1] : null)) return null;

  const next = decks.map((col) => [...col]);
  next[to].push(...next[from].splice(start));
  return settle(next);
};

export const dealStockRow = (
  decks: Card[][],
  stockPileIndex: number,
): MoveResult | null => {
  if (isDealBlocked(decks)) return null;
  const stockIdx = 10 + stockPileIndex;
  const pile = decks[stockIdx];
  if (!pile?.length) return null;

  const next = decks.map((col) => [...col]);
  pile.slice(0, 10).forEach((c, i) => next[i].push({ ...c, isDown: false }));
  next[stockIdx] = [];
  return settle(next);
};

export type GameHintKind = "complete" | "move" | "deal" | "empty" | "stuck";

export type GameHint = {
  kind: GameHintKind;
  text: string;
  from?: number;
  to?: number;
  start?: number;
};

const runLengthFromBottom = (col: Card[]): number => {
  if (!col.length || col[col.length - 1].isDown) return 0;
  let n = 1;
  for (let i = col.length - 2; i >= 0; i--) {
    if (col[i].isDown) break;
    if (getRank(col[i].rank) !== getRank(col[i + 1].rank) + 1) break;
    n++;
  }
  return n;
};

const scoreMove = (src: Card[], start: number, dst: Card[]): number => {
  const mover = src[start];
  const moving = src.length - start;
  let score = 0;
  if (start > 0 && src[start - 1].isDown) score += 100;
  if (start === 0) score += 35;
  const breaksRun =
    start > 0 &&
    !src[start - 1].isDown &&
    getRank(src[start - 1].rank) === getRank(mover.rank) + 1;
  if (breaksRun) score -= 80;
  if (dst.length === 0) {
    score += getRank(mover.rank) === 13 ? 25 : 8;
  } else {
    score += 10 + Math.min(runLengthFromBottom(dst), 6);
  }
  return score + Math.min(moving, 8);
};

const describeMove = (
  src: Card[],
  start: number,
  from: number,
  dst: Card[],
  to: number,
): string => {
  const extra = src.length - start - 1;
  const onto = dst.length === 0 ? "an empty space" : dst[dst.length - 1].rank;
  const extras = extra > 0 ? ` and ${extra} more` : "";
  let why = "";
  if (start > 0 && src[start - 1].isDown) why = " Turns a hidden card up.";
  else if (start === 0) why = " Clears the column.";
  return `Move ${src[start].rank}${extras} onto ${onto} (column ${from + 1} → column ${to + 1}).${why}`;
};

/** Ranked suggestions; first click = best, later clicks cycle alternatives. */
export const listGameHints = (decks: Card[][]): GameHint[] => {
  for (let c = 0; c < 10; c++) {
    if (checkCompletedSet(decks[c] ?? [])) {
      return [
        {
          kind: "complete",
          text: `Column ${c + 1} has a full King-to-Ace run — it clears after your next move.`,
          from: c,
        },
      ];
    }
  }

  const moves: (GameHint & { score: number })[] = [];
  for (let from = 0; from < 10; from++) {
    const src = decks[from] ?? [];
    for (let start = 0; start < src.length; start++) {
      if (src[start].isDown) continue;
      if (!isValidDescendingRun(src, start)) continue;
      for (let to = 0; to < 10; to++) {
        if (from === to) continue;
        const dst = decks[to] ?? [];
        const targetTop = dst.length === 0 ? null : dst[dst.length - 1];
        if (targetTop?.isDown) continue;
        if (!isValidMove(src[start], targetTop)) continue;
        // Relocating a whole column onto another empty column changes nothing.
        if (start === 0 && dst.length === 0) continue;
        moves.push({
          kind: "move",
          from,
          to,
          start,
          score: scoreMove(src, start, dst),
          text: describeMove(src, start, from, dst, to),
        });
      }
    }
  }

  if (moves.length) {
    return moves.sort((a, b) => b.score - a.score).map(({ score: _, ...hint }) => hint);
  }

  if (isDealBlocked(decks)) {
    const emptyAt = decks.findIndex(
      (col, i) => i < 10 && (col?.length ?? 0) === 0,
    );
    return [
      {
        kind: "empty",
        text: "Fill empty columns before you can deal from the stock.",
        to: emptyAt >= 0 ? emptyAt : undefined,
      },
    ];
  }

  if (decks.slice(10, 15).some((d) => (d?.length ?? 0) > 0)) {
    return [
      {
        kind: "deal",
        text: "No tableau move — deal a row from the stock.",
      },
    ];
  }

  return [{ kind: "stuck", text: "No obvious move — try Undo or a different stack, or start a New Game." }];
};
