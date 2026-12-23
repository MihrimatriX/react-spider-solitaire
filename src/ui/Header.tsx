import { useEffect, useState, type ReactNode } from "react";
import styles from "../styles/Header.module.css";
import { isMuted, setMuted } from "../utils/sound";

/** 24px line icon; children are SVG shapes drawn with the current text colour. */
const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    className={styles.icon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

interface HeaderProps {
  completed: number;
  moveCount: number;
  onNewGame: () => void;
  onUndo?: () => void;
  onHint?: () => void;
  canUndo?: boolean;
  paused?: boolean;
  onPauseChange?: (paused: boolean) => void;
  /** Seconds already on the clock when a saved game is resumed. */
  initialTime?: number;
  onTimeChange?: (seconds: number) => void;
}

const formatTime = (s: number): string => {
  const mm = String(Math.floor((s % 3600) / 60));
  const ss = String(s % 60).padStart(2, "0");
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm.padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
};

/** Top bar. The parent remounts it for each deal (via `key`), which resets the clock. */
export default function Header({
  completed,
  moveCount,
  onNewGame,
  onUndo,
  onHint,
  canUndo = false,
  paused = false,
  onPauseChange,
  initialTime = 0,
  onTimeChange,
}: HeaderProps) {
  const [timer, setTimer] = useState(initialTime);
  const [soundOn, setSoundOn] = useState(() => !isMuted());
  const isGameCompleted = completed >= 8;
  const isRunning = !paused && !isGameCompleted;
  const userPaused = paused && !isGameCompleted;

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => onTimeChange?.(timer), [timer, onTimeChange]);

  const toggleSound = (): void => {
    setMuted(soundOn);
    setSoundOn(!soundOn);
  };

  const pauseLabel = isGameCompleted ? "Game finished" : isRunning ? "Pause game" : "Resume game";

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button
          type="button"
          className={styles.btn}
          onClick={onNewGame}
          aria-label="New game"
          title="New game"
        >
          <Icon>
            <rect x="3" y="7" width="11" height="14" rx="2" />
            <path d="M8 3.5h10a2 2 0 0 1 2 2V17" />
          </Icon>
          <span className={styles.label}>New game</span>
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={onUndo}
          disabled={!canUndo || userPaused}
          aria-label="Undo"
          title="Undo"
        >
          <Icon>
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </Icon>
          <span className={styles.label}>Undo</span>
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={onHint}
          disabled={userPaused || isGameCompleted}
          aria-label="Hint"
          title="Highlight a suggested move"
        >
          <Icon>
            <path d="M9.5 18h5M10.5 21.5h3" />
            <path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.6v.1h6v-.1c0-.6.3-1.2.8-1.6A6.5 6.5 0 0 0 12 2.5z" />
          </Icon>
          <span className={styles.label}>Hint</span>
        </button>
      </div>
      <dl className={styles.stats}>
        <div className={styles.statItem}>
          <dt className={styles.statLabel}>Sets</dt>
          <dd
            className={`${styles.statValue} ${isGameCompleted ? styles.completed : ""}`}
          >
            {completed}/8
          </dd>
        </div>
        <div className={styles.statItem}>
          <dt className={styles.statLabel}>Moves</dt>
          <dd className={styles.statValue}>{moveCount}</dd>
        </div>
        <div className={styles.statItem}>
          <dt className={styles.statLabel}>Time</dt>
          <dd className={styles.statValue}>{formatTime(timer)}</dd>
        </div>
      </dl>
      <div className={styles.rightSection}>
        <button
          type="button"
          className={`${styles.btn} ${styles.iconBtn}`}
          onClick={toggleSound}
          aria-label={soundOn ? "Mute sounds" : "Unmute sounds"}
          aria-pressed={!soundOn}
          title={soundOn ? "Mute sounds" : "Unmute sounds"}
        >
          <Icon>
            <path d="M11 5 6 9H3v6h3l5 4z" />
            {soundOn ? (
              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
            ) : (
              <path d="m16 9 6 6M22 9l-6 6" />
            )}
          </Icon>
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.iconBtn}`}
          onClick={() => onPauseChange?.(!paused)}
          disabled={isGameCompleted}
          aria-label={pauseLabel}
          title={pauseLabel}
        >
          <Icon>
            {isRunning ? (
              <path d="M8 5v14M16 5v14" />
            ) : (
              <path d="M7 4.5v15l12-7.5z" />
            )}
          </Icon>
        </button>
      </div>
    </header>
  );
}
