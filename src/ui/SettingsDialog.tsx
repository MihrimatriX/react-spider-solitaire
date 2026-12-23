import Choice from "./Choice";
import Dialog from "./Dialog";
import styles from "../styles/Dialog.module.css";
import { BACKS, backUrl, type CardBack } from "../cards/art";
import { t, type TextKey } from "../i18n";
import { LANGS, setPrefs, TABLES, usePrefs, type Lang, type Table } from "../prefs";

const KEYS: [keys: string[], text: TextKey][] = [
  [["←", "→", "↑", "↓"], "key.arrows"],
  [["Enter"], "key.enter"],
  [["key.spaceName"], "key.space"],
  [["U"], "key.undo"],
  [["H"], "key.hint"],
  [["D"], "key.deal"],
  [["N"], "key.new"],
  [["P"], "key.pause"],
];

/** Changes apply at once, so there is nothing to save or cancel. */
export default function SettingsDialog({ onClose }: { onClose: () => void }) {
  const prefs = usePrefs();

  return (
    <Dialog title={t("set.title")} onClose={onClose} wide>
      <Choice
        legend={t("set.table")}
        name="table"
        value={prefs.table}
        onChange={(table) => setPrefs({ table })}
        options={(Object.keys(TABLES) as Table[]).map((value) => ({
          value,
          label: t(`table.${value}`),
          preview: <span className={styles.swatch} data-table={value} />,
        }))}
      />
      <Choice
        legend={t("set.back")}
        name="back"
        value={prefs.back}
        onChange={(back) => setPrefs({ back })}
        options={(Object.keys(BACKS) as CardBack[]).map((value) => ({
          value,
          label: t(`back.${value}`),
          preview: <img className={styles.backPreview} src={backUrl(value)} alt="" />,
        }))}
      />
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={prefs.fourColour}
          onChange={(e) => setPrefs({ fourColour: e.target.checked })}
        />
        <span>
          {t("set.fourColour")}
          <small>{t("set.fourColourText")}</small>
        </span>
      </label>
      <Choice
        legend={t("set.lang")}
        name="lang"
        value={prefs.lang}
        onChange={(lang) => setPrefs({ lang })}
        options={(Object.keys(LANGS) as Lang[]).map((value) => ({ value, label: LANGS[value] }))}
      />
      <section className={styles.keys} aria-label={t("set.keys")}>
        <h3>{t("set.keys")}</h3>
        <dl>
          {KEYS.map(([keys, text]) => (
            <div key={text}>
              <dt>
                {keys.map((k) => (
                  <kbd key={k}>{k === "key.spaceName" ? t(k) : k}</kbd>
                ))}
              </dt>
              <dd>{t(text)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className={styles.actions}>
        <button className={styles.primary} value="close">
          {t("close")}
        </button>
      </div>
    </Dialog>
  );
}
