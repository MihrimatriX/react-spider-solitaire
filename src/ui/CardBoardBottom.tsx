import styles from "../styles/CardBoardBottom.module.css";
import cardStyles from "../styles/Card.module.css";
import StockCards from "./StockCards";
import type { Card } from "../types/game";
import { getRank } from "../utils/game";

interface CardBoardBottomProps {
  stockDecks: Card[][];
  /** Completed K→A runs. */
  foundation?: Card[][];
  blocked: boolean;
  onDeal: (index: number) => void;
  highlightDeal?: boolean;
  /** Blocks clicks and keyboard focus, e.g. while paused. */
  inert?: boolean;
}

export default function CardBoardBottom({
  stockDecks,
  foundation = [],
  blocked,
  onDeal,
  highlightDeal = false,
  inert = false,
}: CardBoardBottomProps) {
  const filled = stockDecks.map((d) => d.length > 0);
  const remaining = filled.filter(Boolean).length;
  // Later piles render on top, so the visible pile is the last non-empty one.
  const topPile = filled.lastIndexOf(true);
  return (
    <div className={styles.bottomCardBoard} data-raise inert={inert}>
      {stockDecks.map((stockDeck, index) => (
        <StockCards
          key={index}
          index={index}
          size={stockDeck.length}
          remaining={remaining}
          blocked={blocked}
          onDeal={onDeal}
          highlightDeal={highlightDeal && index === topPile}
        />
      ))}
      <div
        className={styles.foundation}
        aria-label={`${foundation.length} of 8 sets complete`}
        role="img"
      >
        {foundation.map((run, i) => (
          <div
            key={run[0]?.id ?? i}
            className={styles.pile}
            style={{ right: `calc(var(--card-w) * ${(foundation.length - 1 - i) * 0.22})` }}
          >
            {/* Ace at the bottom, King on top, so a clearing run lands A-first. */}
            {[...run].reverse().map((c) => (
              <div
                key={c.id}
                className={cardStyles.card}
                data-card-id={c.id}
                data-rank={getRank(c.rank)}
                data-isdown="false"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
