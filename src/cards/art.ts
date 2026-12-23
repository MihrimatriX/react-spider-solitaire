/** Where each card's picture is. The clubs and the red back are the original set; the rest were made from them. */
import type { CardRank, Suit } from "../types/game";

const DIR = `${import.meta.env.BASE_URL}assets/game/`;

export const BACKS = {
  crimson: "cardBack.png",
  navy: "cardBack-navy.webp",
  emerald: "cardBack-emerald.webp",
  onyx: "cardBack-onyx.webp",
} as const;
export type CardBack = keyof typeof BACKS;

export const backUrl = (back: CardBack): string => DIR + BACKS[back];

const FOLDERS: Record<Exclude<Suit, "C">, string> = { S: "spades", H: "hearts", D: "diamonds" };

/** The four-colour deck has blue diamonds and green clubs. */
export const faceUrl = (suit: Suit, rank: CardRank, fourColour: boolean): string => {
  if (suit === "C") return DIR + (fourColour ? `clubs-green/${rank}.webp` : `${rank}.png`);
  return `${DIR}${FOLDERS[suit]}${suit === "D" && fourColour ? "-blue" : ""}/${rank}.webp`;
};
