import { useState } from "react";
import Dialog from "./Dialog";
import SuitChoice from "./SuitChoice";
import styles from "../styles/Dialog.module.css";
import { t } from "../i18n";
import type { SuitCount } from "../types/game";

interface NewGameDialogProps {
  suits: SuitCount;
  /** The game has moves in it, so starting over loses something. */
  inProgress: boolean;
  onStart: (suits: SuitCount) => void;
  onRestart: () => void;
  onCancel: () => void;
}

/** Picks the difficulty and asks before a game in progress is thrown away. */
export default function NewGameDialog({
  suits,
  inProgress,
  onStart,
  onRestart,
  onCancel,
}: NewGameDialogProps) {
  const [choice, setChoice] = useState(suits);

  const handleClose = (value: string): void => {
    if (value === "new") onStart(choice);
    else if (value === "restart") onRestart();
    else onCancel();
  };

  return (
    <Dialog title={t("new.title")} onClose={handleClose}>
      <SuitChoice value={choice} onChange={setChoice} />
      {inProgress && <p className={styles.text}>{t("new.warning")}</p>}
      <div className={styles.actions}>
        {/* First in the form, so Enter on a radio button keeps the game. */}
        <button className={styles.secondary} value="cancel">
          {t("new.cancel")}
        </button>
        {inProgress && (
          <button className={styles.secondary} value="restart">
            {t("new.restart")}
          </button>
        )}
        <button className={styles.primary} value="new">
          {t("new.start")}
        </button>
      </div>
    </Dialog>
  );
}
