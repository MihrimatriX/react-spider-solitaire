import type { CSSProperties, ReactNode } from "react";
import styles from "../styles/Choice.module.css";

interface ChoiceProps<T extends string | number> {
  legend: string;
  name: string;
  value: T;
  options: readonly { value: T; label: string; note?: string; preview?: ReactNode }[];
  onChange: (value: T) => void;
}

/** A row of radio buttons drawn as tiles. */
export default function Choice<T extends string | number>({
  legend,
  name,
  value,
  options,
  onChange,
}: ChoiceProps<T>) {
  return (
    <fieldset className={styles.choice} style={{ "--n": options.length } as CSSProperties}>
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={styles.option}>
          <input
            type="radio"
            name={name}
            checked={o.value === value}
            onChange={() => onChange(o.value)}
          />
          {o.preview}
          <span className={styles.label}>{o.label}</span>
          {o.note && <span className={styles.note}>{o.note}</span>}
        </label>
      ))}
    </fieldset>
  );
}
