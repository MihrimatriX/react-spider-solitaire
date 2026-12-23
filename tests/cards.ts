import type { Card, CardRank, Suit } from "../src/types/game";

let nextId = 0;

/** A test card with an id of its own. */
export const card = (rank: CardRank, isDown = false, suit: Suit = "S"): Card => ({
  id: nextId++,
  suit,
  rank,
  isDown,
});

/** Face-up cards from short names: "10H" is the ten of hearts, a bare "10" the ten of spades. */
export const col = (...names: string[]): Card[] =>
  names.map((name) => {
    const [, rank, suit] = /^(\w+?)([SHDC]?)$/.exec(name)!;
    return card(rank as CardRank, false, (suit || "S") as Suit);
  });

/** Ten columns (padded with lone 5s, which nothing in these tests fits on) and one stock pile. */
export const board = (cols: Card[][], stock: Card[] = col("A")): Card[][] => [
  ...cols,
  ...Array.from({ length: 10 - cols.length }, () => col("5")),
  stock,
  ...Array.from({ length: 4 }, () => []),
];
