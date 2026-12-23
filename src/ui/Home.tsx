import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { SettingsIcon } from "./icons";
import SettingsDialog from "./SettingsDialog";
import StatsTable from "./StatsTable";
import SuitChoice from "./SuitChoice";
import { formatTime, t } from "../i18n";
import { setPrefs, usePrefs } from "../prefs";
import styles from "../styles/Home.module.css";
import { loadGame } from "../utils/save";

const FAN = ["H9", "C10", "DJ", "SQ", "CK"];
const RULES = ["rule.1", "rule.2", "rule.3", "rule.4", "rule.5", "rule.6"] as const;

export default function Home() {
  const { suits } = usePrefs();
  const [saved] = useState(loadGame);
  const [settings, setSettings] = useState(false);
  const inProgress = saved && saved.game.moveCount > 0 ? saved : null;

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.settings}
        onClick={() => setSettings(true)}
        aria-label={t("nav.settings")}
        title={t("nav.settings")}
      >
        <SettingsIcon />
      </button>
      <main className={styles.content}>
        <section className={styles.hero}>
          <div className={styles.fan} aria-hidden="true">
            {FAN.map((face, i) => (
              <span
                key={face}
                data-face={face}
                style={{ "--i": i - (FAN.length - 1) / 2 } as CSSProperties}
              />
            ))}
          </div>
          <h1 className={styles.title}>Spider Solitaire</h1>
          <p className={styles.subtitle}>{t("home.subtitle")}</p>
          {!inProgress && (
            <div className={styles.picker}>
              <SuitChoice value={suits} onChange={(n) => setPrefs({ suits: n })} />
            </div>
          )}
          <Link to="/game" className={styles.startButton}>
            {t(inProgress ? "home.continue" : "home.start")}
          </Link>
          {inProgress && (
            <p className={styles.progress}>
              {t("home.progress", {
                suits: t(`suits.${inProgress.game.suits}`),
                moves: inProgress.game.moveCount,
                time: formatTime(inProgress.time),
              })}
            </p>
          )}
        </section>
        <div className={styles.side}>
          <StatsTable />
          <section className={styles.panel} aria-labelledby="how-to-play">
            <h2 id="how-to-play">{t("home.howTo")}</h2>
            <ol>
              {RULES.map((rule) => (
                <li key={rule}>{t(rule)}</li>
              ))}
            </ol>
          </section>
        </div>
      </main>
      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
    </div>
  );
}
