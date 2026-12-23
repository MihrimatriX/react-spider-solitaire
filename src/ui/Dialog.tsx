import { useEffect, useRef, type ReactNode } from "react";
import styles from "../styles/Dialog.module.css";

interface DialogProps {
  title: string;
  /** Gets the `value` of the button that closed the dialog; empty when dismissed with Esc. */
  onClose: (value: string) => void;
  wide?: boolean;
  children: ReactNode;
}

/** Native modal <dialog>: focus trap, Esc to close and the backdrop come from the browser. */
export default function Dialog({ title, onClose, wide = false, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal?.();
    // showModal focuses the first control; a radio group should start on its current choice.
    dialog.querySelector<HTMLElement>("[data-autofocus], input:checked")?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog}${wide ? ` ${styles.wide}` : ""}`}
      aria-labelledby="dialog-title"
      onClose={(e) => onClose(e.currentTarget.returnValue)}
    >
      <form method="dialog">
        <h2 id="dialog-title" className={styles.title}>
          {title}
        </h2>
        {children}
      </form>
    </dialog>
  );
}
