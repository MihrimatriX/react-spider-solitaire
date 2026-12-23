import type { CSSProperties } from "react";
import { Link } from "react-router";
import styles from "../styles/Home.module.css";
import { loadGame } from "../utils/save";

const FAN = ["9", "10", "J", "Q", "K"];

export default function Home() {
  const inProgress = (loadGame()?.game.moveCount ?? 0) > 0;
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <section className={styles.hero}>
          <div className={styles.fan} aria-hidden="true">
            {FAN.map((rank, i) => (
              <span
                key={rank}
                style={
                  {
                    "--i": i - (FAN.length - 1) / 2,
                    backgroundImage: `url("${import.meta.env.BASE_URL}assets/game/${rank}.png")`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
          <h1 className={styles.title}>Spider Solitaire</h1>
          <p className={styles.subtitle}>
            One suit, ten columns, eight runs from King down to Ace.
          </p>
          <Link to="/game" className={styles.startButton}>
            {inProgress ? "Continue game" : "Start game"}
          </Link>
        </section>
        <section className={styles.rules} aria-labelledby="how-to-play">
          <h2 id="how-to-play">How to play</h2>
          <ol>
            <li>Build descending runs in each column, King high down to Ace.</li>
            <li>A face-up stack can move only if it is one unbroken descending run.</li>
            <li>Drag a stack onto a card one rank higher, or tap it to send it to the best spot.</li>
            <li>Any run can go into an empty column.</li>
            <li>Deal from the stock when no column is empty: one card lands on each column.</li>
            <li>Clear eight King-to-Ace runs to win. Hint, Undo and Pause sit in the top bar.</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
