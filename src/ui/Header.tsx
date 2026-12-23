import { useEffect, useState } from "react";
import { Icon, SettingsIcon } from "./icons";
import { formatTime, t } from "../i18n";
import styles from "../styles/Header.module.css";
import { isMuted, setMuted } from "../utils/sound";

interface HeaderProps {
  completed: number;
  moveCount: number;
  score?: number;
  onHome?: () => void;
  onNewGame: () => void;
  onUndo?: () => void;
  onHint?: () => void;
  onSettings?: () => void;
  canUndo?: boolean;
  paused?: boolean;
  onPauseChange?: (paused: boolean) => void;
  /** Seconds already on the clock when a saved game is resumed. */
  initialTime?: number;
  onTimeChange?: (seconds: number) => void;
}

/** Top bar. The parent remounts it for each deal (via `key`), which resets the clock. */
export default function Header({
  completed,
  moveCount,
  score,
  onHome,
  onNewGame,
  onUndo,
  onHint,
  onSettings,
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
    const id = setInterval(() => setTimer((seconds) => seconds + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => onTimeChange?.(timer), [timer, onTimeChange]);

  const toggleSound = (): void => {
    setMuted(soundOn);
    setSoundOn(!soundOn);
  };

  const pauseLabel = t(isGameCompleted ? "nav.finished" : isRunning ? "nav.pause" : "nav.resume");
  const soundLabel = t(soundOn ? "nav.mute" : "nav.unmute");

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        {onHome && (
          <button
            type="button"
            className={`${styles.btn} ${styles.iconBtn}`}
            onClick={onHome}
            aria-label={t("nav.home")}
            title={t("nav.home")}
          >
            <Icon>
              <path d="m3 11 9-7.5 9 7.5" />
              <path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20" />
            </Icon>
          </button>
        )}
        <button
          type="button"
          className={styles.btn}
          onClick={onNewGame}
          aria-label={t("nav.new")}
          title={t("nav.new")}
        >
          <Icon>
            <rect x="3" y="7" width="11" height="14" rx="2" />
            <path d="M8 3.5h10a2 2 0 0 1 2 2V17" />
          </Icon>
          <span className={styles.label}>{t("nav.new")}</span>
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={onUndo}
          disabled={!canUndo || userPaused}
          aria-label={t("nav.undo")}
          title={t("nav.undo")}
        >
          <Icon>
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </Icon>
          <span className={styles.label}>{t("nav.undo")}</span>
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={onHint}
          disabled={userPaused || isGameCompleted}
          aria-label={t("nav.hint")}
          title={t("nav.hintTitle")}
        >
          <Icon>
            <path d="M9.5 18h5M10.5 21.5h3" />
            <path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.6v.1h6v-.1c0-.6.3-1.2.8-1.6A6.5 6.5 0 0 0 12 2.5z" />
          </Icon>
          <span className={styles.label}>{t("nav.hint")}</span>
        </button>
      </div>
      <dl className={styles.stats}>
        <div className={styles.statItem}>
          <dt className={styles.statLabel}>{t("stat.sets")}</dt>
          <dd
            className={`${styles.statValue} ${isGameCompleted ? styles.completed : ""}`}
          >
            {completed}/8
          </dd>
        </div>
        {score !== undefined && (
          <div className={styles.statItem}>
            <dt className={styles.statLabel}>{t("stat.score")}</dt>
            <dd className={styles.statValue}>{score}</dd>
          </div>
        )}
        <div className={styles.statItem}>
          <dt className={styles.statLabel}>{t("stat.moves")}</dt>
          <dd className={styles.statValue}>{moveCount}</dd>
        </div>
        <div className={styles.statItem}>
          <dt className={styles.statLabel}>{t("stat.time")}</dt>
          <dd className={styles.statValue}>{formatTime(timer)}</dd>
        </div>
      </dl>
      <div className={styles.rightSection}>
        {onSettings && (
          <button
            type="button"
            className={`${styles.btn} ${styles.iconBtn}`}
            onClick={onSettings}
            aria-label={t("nav.settings")}
            title={t("nav.settings")}
          >
            <SettingsIcon />
          </button>
        )}
        <button
          type="button"
          className={`${styles.btn} ${styles.iconBtn}`}
          onClick={toggleSound}
          aria-label={soundLabel}
          title={soundLabel}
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
