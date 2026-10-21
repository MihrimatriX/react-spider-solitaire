import React from "react";
import Card from "./Card";
import styles from "../styles/CardHolder.module.css";
import type { Card as CardType } from "../types/game";
import type { GameHint } from "../utils/game";

/** Vertical step to the next card, as a fraction of card height. */
const DOWN_STEP = 0.1;
const UP_STEP = 0.22;

interface CardHolderProps {
  deck: CardType[];
  deckIndex: number;
  hint?: GameHint | null;
  onMove?: (from: number, start: number, to: number) => boolean;
  onAutoMove?: (from: number, start: number) => void;
}

const CardHolder: React.FC<CardHolderProps> = ({
  deck,
  deckIndex,
  hint = null,
  onMove,
  onAutoMove,
}) => {
  const validCards = deck.filter((card) => card && card.rank);

  const isEmpty = validCards.length === 0;

  const isHintSource = hint?.from === deckIndex;
  const isHintTarget = hint?.to === deckIndex;
  const hintHolder =
    isHintTarget && isEmpty ? "target" : isHintSource && isEmpty ? "source" : undefined;

  // Natural fan, squeezed linearly when the column would overflow the board (--stack-max).
  let acc = 0;
  const offsets = validCards.map((card) => {
    const at = acc;
    acc += card.isDown ? DOWN_STEP : UP_STEP;
    return at;
  });
  const last = offsets[offsets.length - 1] || 1;

  return (
    <div
      className={`${styles.cardHolder} cardHolder${isEmpty ? ` ${styles.emptyColumn}` : ""}`}
      id={deckIndex.toString()}
      data-deck-index={deckIndex.toString()}
      data-empty-column={isEmpty ? "true" : "false"}
      data-hint={hintHolder}
      data-testid="card-holder"
    >
      {validCards.map((card, index) => {
        let cardHint: "source" | "target" | undefined;
        if (isHintSource && (hint?.kind === "complete" || index >= (hint?.start ?? 0))) {
          cardHint = "source";
        } else if (isHintTarget && index === validCards.length - 1) {
          cardHint = "target";
        }
        const at = offsets[index];
        return (
          <Card
            data={card}
            key={card.id ?? `${card.rank}-${index}`}
            index={index}
            deckIndex={deckIndex}
            column={validCards}
            top={`min(var(--card-h) * var(--fan) * ${at}, var(--stack-max) * ${at / last})`}
            hint={cardHint}
            onMove={onMove}
            onAutoMove={onAutoMove}
          />
        );
      })}
    </div>
  );
};

export default CardHolder;
