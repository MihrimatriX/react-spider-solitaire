import { useEffect, useRef, type CSSProperties } from "react";
import styles from "../styles/WinDialog.module.css";

interface WinDialogProps {
  moves: number;
  onPlayAgain: () => void;
  onClose: () => void;
}

/** Native modal <dialog>: focus trap, Esc to close and the backdrop come from the browser. */
export default function WinDialog({ moves, onPlayAgain, onClose }: WinDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal?.();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="win-title"
      onClose={(e) => (e.currentTarget.returnValue === "again" ? onPlayAgain() : onClose())}
    >
      <form method="dialog">
        <button className={styles.close} value="close" aria-label="Close">
          ×
        </button>
        <h2 id="win-title" className={styles.title}>
          You won
        </h2>
        <p className={styles.text}>
          All eight King-to-Ace runs are complete in <strong>{moves}</strong> moves.
        </p>
        <div className={styles.cards} aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
        <div className={styles.actions}>
          <button className={styles.primary} value="again" autoFocus>
            Play again
          </button>
          <button className={styles.secondary} value="close">
            Close
          </button>
        </div>
      </form>
    </dialog>
  );
}
