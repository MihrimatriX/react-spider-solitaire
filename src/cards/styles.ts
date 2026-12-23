/** Turns the card art into one stylesheet, so any element with a data-face attribute shows that card. */
import type { Card, CardRank, Suit } from "../types/game";
import { backUri, faceUri, type CardBack } from "./art";

const SUITS: Suit[] = ["S", "H", "D", "C"];
const RANKS: CardRank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

/** Value for the data-face attribute, e.g. "H10", or "back". */
export const faceOf = ({ suit, rank, isDown }: Card): string => (isDown ? "back" : suit + rank);

let sheet: HTMLStyleElement | undefined;

/** On narrow screens, cards inside a data-compact element get the large-print face. */
export const applyCardStyles = (back: CardBack, fourColour: boolean): void => {
  const faces = (compact: boolean): string =>
    SUITS.flatMap((s) =>
      RANKS.map((r) => `${compact ? "[data-compact] " : ""}[data-face="${s}${r}"]{background-image:url("${faceUri(s, r, fourColour, compact)}")}`),
    ).join("");
  sheet ??= document.head.appendChild(document.createElement("style"));
  sheet.textContent =
    `[data-face]{background-size:cover}[data-face="back"]{background-image:url("${backUri(back)}")}` +
    `${faces(false)}@media (max-width:600px){${faces(true)}}`;
};
