import type { Lang } from "./prefs";

export const SITE_NAME = "Spider Solitaire";

export const DEFAULT_DESCRIPTION =
  "Play Spider Solitaire online for free with one, two or four suits. Classic card game with hints, undo, statistics and offline play.";

export const SEO = {
  home: {
    title: "Spider Solitaire | Play Classic Solitaire",
    description: DEFAULT_DESCRIPTION,
  },
  game: {
    title: "Play Spider Solitaire",
    description: "Deal, sequence, and complete eight King-to-Ace runs. Hints, undo, and a timer included.",
  },
} as const;

type Page = { title: string; description: string };

const SEO_TR: Record<keyof typeof SEO, Page> = {
  home: {
    title: "Spider Solitaire | Ücretsiz Örümcek Solitaire",
    description:
      "Tek, iki ya da dört takımla ücretsiz Spider Solitaire oyna. İpucu, geri alma, istatistik ve çevrimdışı oyun.",
  },
  game: {
    title: "Spider Solitaire oyna",
    description: "Papazdan Asa sekiz seriyi tamamla. İpucu, geri alma ve süre dahil.",
  },
};

export function seoForPath(pathname: string, lang: Lang = "en"): Page {
  return (lang === "tr" ? SEO_TR : SEO)[pathname.replace(/\/$/, "") === "/game" ? "game" : "home"];
}
