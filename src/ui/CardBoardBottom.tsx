import styles from "../styles/CardBoardBottom.module.css";
import cardStyles from "../styles/Card.module.css";
import StockCards from "./StockCards";
import { faceOf } from "../cards/styles";
import { t } from "../i18n";
import type { Card } from "../types/game";

interface CardBoardBottomProps {
  stockDecks: Card[][];
  /** Completed K→A runs. */
  foundation?: Card[][];
  blocked: boolean;
  onDeal: (index: number) => void;
  highlightDeal?: boolean;
  /** Celebrate the newest pile: it was cleared by the last move. */
  celebrate?: boolean;
  /** Blocks clicks and keyboard focus, e.g. while paused. */
  inert?: boolean;
}

export default function CardBoardBottom({
  stockDecks,
  foundation = [],
  blocked,
  onDeal,
  highlightDeal = false,
  celebrate = false,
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
        aria-label={t("foundation", { n: foundation.length })}
        role="img"
      >
        {foundation.map((run, i) => (
          <div
            key={run[0]?.id ?? i}
            className={styles.pile}
            data-foundation-pile
            data-celebrate={celebrate && i === foundation.length - 1 ? "true" : undefined}
            style={{ right: `calc(var(--card-w) * ${(foundation.length - 1 - i) * 0.22})` }}
          >
            {/* Ace at the bottom, King on top, so a clearing run lands A-first. */}
            {[...run].reverse().map((c) => (
              <div
                key={c.id}
                className={cardStyles.card}
                data-card-id={c.id}
                data-face={faceOf(c)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
