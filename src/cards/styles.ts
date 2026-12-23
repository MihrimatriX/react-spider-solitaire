/** Turns the card pictures into one stylesheet, so any element with a data-face attribute shows that card. */
import type { Card, CardRank, Suit } from "../types/game";
import { backUrl, faceUrl, type CardBack } from "./art";

const SUITS: Suit[] = ["C", "H", "S", "D"];
const RANKS: CardRank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

/** Value for the data-face attribute, e.g. "H10", or "back". */
export const faceOf = ({ suit, rank, isDown }: Card): string => (isDown ? "back" : suit + rank);

let sheet: HTMLStyleElement | undefined;

export const applyCardStyles = (back: CardBack, fourColour: boolean): void => {
  const rule = (face: string, url: string): string => `[data-face="${face}"]{background-image:url("${url}")}`;
  sheet ??= document.head.appendChild(document.createElement("style"));
  sheet.textContent =
    "[data-face]{background:#fbfaf6 center/100% 100%}" +
    rule("back", backUrl(back)) +
    SUITS.flatMap((s) => RANKS.map((r) => rule(s + r, faceUrl(s, r, fourColour)))).join("");
};
