import { afterEach, describe, it, expect, vi } from "vitest";
import { cardName, formatTime, t } from "../src/i18n";
import { getPrefs, setPrefs } from "../src/prefs";
import { listGameHints } from "../src/utils/game";
import { board, card, col } from "./cards";

describe("languages", () => {
  afterEach(() => setPrefs({ lang: "en" }));

  it("fills in placeholders", () => {
    expect(t("foundation", { n: 3 })).toBe("3 of 8 sets complete");
    setPrefs({ lang: "tr" });
    expect(t("foundation", { n: 3 })).toBe("8 seriden 3 tanesi tamam");
  });

  it("names cards the way each language does", () => {
    expect(cardName(card("K", false, "C"))).toBe("King of clubs");
    setPrefs({ lang: "tr" });
    expect(cardName(card("Q", false, "H"))).toBe("Kupa Kız");
  });

  it("translates hints", () => {
    setPrefs({ lang: "tr" });
    expect(listGameHints(board([col("9H"), col("10H")]))[0].text).toBe(
      "9♥ kartını şuraya taşı: 10♥ (1. sütun → 2. sütun). Sütun boşalır.",
    );
  });

  it("formats times", () => {
    expect([5, 75, 3725].map(formatTime)).toEqual(["0:05", "1:15", "1:02:05"]);
  });
});

describe("settings", () => {
  const reload = async () => {
    vi.resetModules();
    return (await import("../src/prefs")).getPrefs();
  };

  it("are remembered", async () => {
    setPrefs({ table: "midnight", back: "navy", suits: 4, fourColour: true });
    expect(await reload()).toEqual(getPrefs());
    setPrefs({ table: "emerald", back: "crimson", suits: 1, fourColour: false });
  });

  it("fall back to the defaults when stored values make no sense", async () => {
    localStorage.setItem("spider:prefs", '{"table":"lava","back":"constructor","suits":3,"lang":"tr"}');
    expect(await reload()).toEqual({ table: "emerald", back: "crimson", suits: 1, fourColour: false, lang: "tr" });
  });
});
