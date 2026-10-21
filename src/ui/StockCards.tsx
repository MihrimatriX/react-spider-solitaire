import React, { useState } from "react";
import styles from "../styles/StockCards.module.css";
import { showError } from "../utils/toaster";

interface StockCardsProps {
  index: number;
  /** Cards in this pile. */
  size: number;
  /** Stock piles still holding cards. */
  remaining: number;
  blocked: boolean;
  onDeal: (index: number) => void;
  highlightDeal?: boolean;
}

const StockCards: React.FC<StockCardsProps> = ({
  index,
  size,
  remaining,
  blocked,
  onDeal,
  highlightDeal = false,
}) => {
  const [shake, setShake] = useState(false);

  if (size === 0) return null;

  const handleDeal = (): void => {
    if (blocked) {
      setShake(true);
      showError("Fill empty columns before dealing.");
      return;
    }
    onDeal(index);
  };

  const label = blocked
    ? "Fill empty columns before dealing from the stock"
    : `Deal one face-up card to each column (${size} in this pile, ${remaining} stock pile(s) left)`;

  return (
    <div
      className={`${styles.stockDeck}${blocked ? ` ${styles.blocked}` : ""}${shake ? ` ${styles.shake}` : ""}`}
      style={{ left: `calc(var(--gap) + env(safe-area-inset-left, 0px) + var(--card-w) * ${index * 0.22})` }}
      data-index={index.toString()}
      data-hint={highlightDeal ? "deal" : undefined}
      data-stock-remaining={remaining}
      data-blocked={blocked ? "true" : "false"}
      role="button"
      tabIndex={0}
      title={label}
      aria-label={label}
      aria-disabled={blocked}
      onClick={handleDeal}
      onAnimationEnd={() => setShake(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleDeal();
        }
      }}
    />
  );
};

export default StockCards;
