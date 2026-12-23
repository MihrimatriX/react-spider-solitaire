import type { CSSProperties } from "react";
import Dialog from "./Dialog";
import styles from "../styles/Dialog.module.css";
import { formatTime, t } from "../i18n";
import type { WinSummary } from "../utils/stats";

interface WinDialogProps {
  summary: WinSummary;
  onPlayAgain: () => void;
  onReplay: () => void;
  onClose: () => void;
}

const FAN = ["SK", "HK", "CK", "DK", "SQ", "HQ", "CQ"];

export default function WinDialog({ summary, onPlayAgain, onReplay, onClose }: WinDialogProps) {
  const handleClose = (value: string): void => {
    if (value === "again") onPlayAgain();
    else if (value === "replay") onReplay();
    else onClose();
  };

  return (
    <Dialog title={t("win.title")} onClose={handleClose}>
      <div className={styles.fan} aria-hidden="true">
        {FAN.map((face, i) => (
          <span key={face} data-face={face} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <p className={styles.text}>{t("win.text")}</p>
      <dl className={styles.results}>
        <div>
          <dt>{t("stat.time")}</dt>
          <dd>{formatTime(summary.time)}</dd>
          {summary.newBestTime && <dd className={styles.record}>{t("win.bestTime")}</dd>}
        </div>
        <div>
          <dt>{t("stat.score")}</dt>
          <dd>{summary.score}</dd>
          {summary.newBestScore && <dd className={styles.record}>{t("win.bestScore")}</dd>}
        </div>
        <div>
          <dt>{t("stat.moves")}</dt>
          <dd>{summary.moves}</dd>
        </div>
      </dl>
      {summary.streak > 1 && <p className={styles.text}>{t("win.streak", { n: summary.streak })}</p>}
      <div className={styles.actions}>
        <button className={styles.secondary} value="close">
          {t("close")}
        </button>
        <button className={styles.secondary} value="replay">
          {t("win.replay")}
        </button>
        <button className={styles.primary} value="again" data-autofocus>
          {t("win.again")}
        </button>
      </div>
    </Dialog>
  );
}
