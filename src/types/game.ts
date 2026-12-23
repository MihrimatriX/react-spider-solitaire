export type Suit = "S" | "H" | "D" | "C";

export type CardRank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

/** Difficulty: how many suits the 104 cards are made of. */
export type SuitCount = 1 | 2 | 4;

export interface Card {
  /** Stable identity (0-103), so a card can be tracked as it moves between piles. */
  id: number;
  suit: Suit;
  rank: CardRank;
  isDown: boolean;
}

export interface GameState {
  suits: SuitCount;
  decks: Card[][];
  /** Completed K→A runs, in the order they were cleared. */
  foundation: Card[][];
  moveCount: number;
}
