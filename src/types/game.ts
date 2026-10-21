export interface Card {
  /** Stable identity (0-103), so a card can be tracked as it moves between piles. */
  id: number;
  rank: string;
  isDown: boolean;
}

export interface GameState {
  decks: Card[][];
  /** Completed K→A runs, in the order they were cleared. */
  foundation: Card[][];
  moveCount: number;
}

export interface GameInit {
  decks: Card[][];
  cards: Card[];
}

export type CardRank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";
