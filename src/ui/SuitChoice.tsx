import Choice from "./Choice";
import { t } from "../i18n";
import { SUIT_COUNTS } from "../prefs";
import type { SuitCount } from "../types/game";

interface SuitChoiceProps {
  value: SuitCount;
  onChange: (suits: SuitCount) => void;
}

/** Difficulty picker: one, two or four suits. */
export default function SuitChoice({ value, onChange }: SuitChoiceProps) {
  return (
    <Choice
      legend={t("suits.legend")}
      name="suits"
      value={value}
      onChange={onChange}
      options={SUIT_COUNTS.map((n) => ({ value: n, label: t(`suits.${n}`), note: t(`level.${n}`) }))}
    />
  );
}
