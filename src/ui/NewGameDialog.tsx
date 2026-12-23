import { useEffect, useRef } from "react";
import styles from "../styles/WinDialog.module.css";

interface NewGameDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks before a game in progress is thrown away. Esc cancels, and focus starts on "Keep playing". */
export default function NewGameDialog({ onConfirm, onCancel }: NewGameDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal?.();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="new-game-title"
      aria-describedby="new-game-text"
      onClose={(e) => (e.currentTarget.returnValue === "new" ? onConfirm() : onCancel())}
    >
      <form method="dialog">
        <h2 id="new-game-title" className={styles.title}>
          Start a new game?
        </h2>
        <p id="new-game-text" className={styles.text}>
          Your current game will be lost.
        </p>
        <div className={styles.actions}>
          <button className={styles.secondary} value="cancel">
            Keep playing
          </button>
          <button className={styles.primary} value="new">
            Start new game
          </button>
        </div>
      </form>
    </dialog>
  );
}
