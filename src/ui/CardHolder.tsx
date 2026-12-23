import Card from "./Card";
import styles from "../styles/CardHolder.module.css";
import type { Card as CardType } from "../types/game";
import type { GameHint } from "../utils/game";
import { t } from "../i18n";

/** Vertical step to the next card, as a fraction of card height. */
const DOWN_STEP = 0.08;
/** Just enough to show a covered card's rank and suit. */
const UP_STEP = 0.25;

/** Natural fan: how far each card sits below the first, in card heights. */
const fanOffsets = (deck: CardType[]): number[] => {
  const offsets: number[] = [];
  let at = 0;
  for (const card of deck) {
    offsets.push(at);
    at += card.isDown ? DOWN_STEP : UP_STEP;
  }
  return offsets;
};

interface CardHolderProps {
  deck: CardType[];
  deckIndex: number;
  hint?: GameHint | null;
  /** First card of the stack picked up with the keyboard, if it is in this column. */
  carriedFrom?: number;
  dropTargets?: (from: number, start: number) => number[];
  onMove?: (from: number, start: number, to: number) => boolean;
  onAutoMove?: (from: number, start: number) => void;
}

export default function CardHolder({
  deck,
  deckIndex,
  hint = null,
  carriedFrom = Infinity,
  dropTargets,
  onMove,
  onAutoMove,
}: CardHolderProps) {
  const isEmpty = deck.length === 0;

  const isHintSource = hint?.from === deckIndex;
  const isHintTarget = hint?.to === deckIndex;
  const hintHolder =
    isHintTarget && isEmpty ? "target" : isHintSource && isEmpty ? "source" : undefined;

  // Squeezed linearly when the column would overflow the board (--stack-max).
  const offsets = fanOffsets(deck);
  const last = offsets[offsets.length - 1] || 1;

  return (
    <div
      className={`${styles.cardHolder}${isEmpty ? ` ${styles.emptyColumn}` : ""}`}
      data-deck-index={deckIndex.toString()}
      data-empty-column={isEmpty ? "true" : "false"}
      data-hint={hintHolder}
      data-testid="card-holder"
      // An empty column has no card to focus, so the slot itself takes part in arrow-key navigation.
      tabIndex={isEmpty ? 0 : undefined}
      role={isEmpty ? "img" : undefined}
      aria-label={isEmpty ? t("column.empty", { n: deckIndex + 1 }) : undefined}
    >
      {deck.map((card, index) => {
        let cardHint: "source" | "target" | undefined;
        if (isHintSource && (hint?.kind === "complete" || index >= (hint?.start ?? 0))) {
          cardHint = "source";
        } else if (isHintTarget && index === deck.length - 1) {
          cardHint = "target";
        }
        const at = offsets[index];
        return (
          <Card
            data={card}
            key={card.id}
            index={index}
            deckIndex={deckIndex}
            column={deck}
            top={`min(var(--card-h) * var(--fan) * ${at}, var(--stack-max) * ${at / last})`}
            hint={cardHint}
            carried={index >= carriedFrom}
            dropTargets={dropTargets}
            onMove={onMove}
            onAutoMove={onAutoMove}
          />
        );
      })}
    </div>
  );
}
