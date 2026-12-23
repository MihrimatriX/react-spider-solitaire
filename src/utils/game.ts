import { cardShort, t } from "../i18n";
import type { Card, CardRank, GameState, Suit, SuitCount } from "../types/game";

const RANKS: CardRank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
/** In the order they join the game: one suit is clubs, two add hearts. */
const SUITS: Suit[] = ["C", "H", "S", "D"];

/** In-place Fisher–Yates. */
const shuffle = <T>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Rank and suit follow from the id: 0-103 is eight copies of A-K, spread over the suits in play. */
export const makeCard = (id: number, isDown: boolean, suits: SuitCount = 1): Card => ({
  id,
  suit: SUITS[Math.floor(id / 13) % suits],
  rank: RANKS[id % 13],
  isDown,
});

export const initiateGame = (suits: SuitCount = 1): Card[][] => {
  const cards = shuffle(Array.from({ length: 104 }, (_, id) => makeCard(id, true, suits)));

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

/** Classic Spider scoring: 500 to start, one off per move, 100 for each cleared run. */
export const scoreOf = ({ moveCount, foundation }: Pick<GameState, "moveCount" | "foundation">): number =>
  500 - moveCount + 100 * foundation.length;

/** How `below` sits on `above`: 2 = next in the same suit (they move together), 1 = next in another suit, 0 = neither. */
const joint = (above: Card | undefined, below: Card): 0 | 1 | 2 => {
  if (!above || above.isDown || below.isDown) return 0;
  if (getRank(above.rank) !== getRank(below.rank) + 1) return 0;
  return above.suit === below.suit ? 2 : 1;
};

/** Suits don't matter for where a card may go, only for what moves together. */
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

/** True if from `start` through the bottom of the column is face-up, strictly descending and all one suit. */
export const isValidDescendingRun = (deck: Card[], start: number): boolean => {
  if (start < 0 || start >= deck.length) return false;
  if (deck[start].isDown) return false;
  for (let i = start + 1; i < deck.length; i++) {
    if (joint(deck[i - 1], deck[i]) !== 2) return false;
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
  while (joint(col[col.length - n - 1], col[col.length - n]) === 2) n++;
  return n;
};

const scoreMove = (src: Card[], start: number, dst: Card[]): number => {
  const mover = src[start];
  const moving = src.length - start;
  let score = 0;
  if (start > 0 && src[start - 1].isDown) score += 100;
  if (start === 0) score += 35;
  const before = joint(src[start - 1], mover);
  const after = joint(dst[dst.length - 1], mover);
  if (before === 2) score -= 80;
  if (before === 1 && after < 2) score -= 20;
  if (dst.length === 0) {
    score += getRank(mover.rank) === 13 ? 25 : 8;
  } else {
    score += 10 + Math.min(runLengthFromBottom(dst), 6);
    if (after === 1) score -= 12;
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
  const more = src.length - start - 1;
  const move = t(more > 0 ? "hint.moveMore" : "hint.move", {
    card: cardShort(src[start]),
    more,
    onto: dst.length ? cardShort(dst[dst.length - 1]) : t("hint.emptySpace"),
    from: from + 1,
    to: to + 1,
  });
  if (start === 0) return `${move} ${t("hint.clears")}`;
  return src[start - 1].isDown ? `${move} ${t("hint.reveals")}` : move;
};

type Move = { from: number; start: number; to: number };

/** Every legal tableau move, best first. */
const listMoves = (decks: Card[][]): Move[] => {
  const moves: (Move & { score: number })[] = [];
  for (let from = 0; from < 10; from++) {
    const src = decks[from] ?? [];
    for (let start = 0; start < src.length; start++) {
      if (!isValidDescendingRun(src, start)) continue;
      for (let to = 0; to < 10; to++) {
        if (from === to) continue;
        const dst = decks[to] ?? [];
        if (!isValidMove(src[start], dst[dst.length - 1] ?? null)) continue;
        // Relocating a whole column onto another empty column changes nothing.
        if (start === 0 && dst.length === 0) continue;
        moves.push({ from, start, to, score: scoreMove(src, start, dst) });
      }
    }
  }
  return moves.sort((a, b) => b.score - a.score);
};

/** Columns the run starting at `start` in column `from` may move to, best first. */
export const legalTargets = (decks: Card[][], from: number, start: number): number[] =>
  listMoves(decks)
    .filter((m) => m.from === from && m.start === start)
    .map((m) => m.to);

export const bestTarget = (decks: Card[][], from: number, start: number): number | undefined =>
  legalTargets(decks, from, start)[0];

/** False for steps sideways: the moved cards end up sitting no better than they did. */
const makesProgress = (decks: Card[][], { from, start, to }: Move): boolean => {
  const src = decks[from];
  const dst = decks[to] ?? [];
  const before = joint(src[start - 1], src[start]);
  const after = joint(dst[dst.length - 1], src[start]);
  // Splitting a run only helps if the moved part joins a longer one.
  if (before === 2) {
    return after === 2 && runLengthFromBottom(dst) > runLengthFromBottom(src.slice(0, start));
  }
  return before === 0 || after === 2;
};

const positionKey = (decks: Card[][]): string =>
  decks.map((col) => col.map((c) => (c.isDown ? `-${c.id}` : c.id)).join()).join("|");

/**
 * Ranked suggestions; first click = best, later clicks cycle alternatives.
 * Moves that lead back to a position in `past` are left out, so following hints never goes in circles.
 */
export const listGameHints = (decks: Card[][], past: Card[][][] = []): GameHint[] => {
  for (let c = 0; c < 10; c++) {
    if (checkCompletedSet(decks[c] ?? [])) {
      return [
        {
          kind: "complete",
          text: t("hint.complete", { n: c + 1 }),
          from: c,
        },
      ];
    }
  }

  const stockLeft = decks.slice(10, 15).some((d) => (d?.length ?? 0) > 0);
  const seen = new Set(past.map(positionKey));
  const fresh = listMoves(decks).filter((m) => {
    const result = moveStack(decks, m.from, m.start, m.to);
    return !!result && !seen.has(positionKey(result.decks));
  });
  let moves = fresh.filter((m) => makesProgress(decks, m));
  if (!moves.length && !stockLeft) {
    // Nothing to deal: shifting a card off another suit may still open something up.
    moves = fresh.filter((m) => joint(decks[m.from][m.start - 1], decks[m.from][m.start]) === 1);
  }

  if (moves.length) {
    return moves.map(({ from, start, to }) => ({
      kind: "move",
      from,
      to,
      start,
      text: describeMove(decks[from], start, from, decks[to] ?? [], to),
    }));
  }

  if (stockLeft && isDealBlocked(decks)) {
    const emptyAt = decks.findIndex(
      (col, i) => i < 10 && (col?.length ?? 0) === 0,
    );
    return [
      {
        kind: "empty",
        text: t("hint.fill"),
        to: emptyAt >= 0 ? emptyAt : undefined,
      },
    ];
  }

  if (stockLeft) {
    return [
      {
        kind: "deal",
        text: t("hint.deal"),
      },
    ];
  }

  return [{ kind: "stuck", text: t("hint.stuck") }];
};
