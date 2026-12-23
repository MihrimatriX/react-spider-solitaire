import styles from "../styles/Home.module.css";
import { formatTime, t } from "../i18n";
import { SUIT_COUNTS } from "../prefs";
import { loadStats } from "../utils/stats";

/** Records per difficulty; hidden until a game has been finished or given up. */
export default function StatsTable() {
  const stats = loadStats();
  const rows = SUIT_COUNTS.filter((n) => stats[n].played > 0);
  if (!rows.length) return null;

  return (
    <section className={styles.panel}>
      <table className={styles.stats}>
        <caption>{t("stats.title")}</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">{t("suits.legend")}</span>
            </th>
            <th scope="col">{t("stats.won")}</th>
            <th scope="col">{t("stats.streak")}</th>
            <th scope="col">{t("stats.time")}</th>
            <th scope="col">{t("stats.score")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((n) => {
            const { played, won, bestStreak, bestTime, bestScore } = stats[n];
            return (
              <tr key={n}>
                <th scope="row">{t(`suits.${n}`)}</th>
                <td>
                  {won}/{played}
                </td>
                <td>{bestStreak}</td>
                <td>{won ? formatTime(bestTime) : "–"}</td>
                <td>{won ? bestScore : "–"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
