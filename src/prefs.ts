/** The player's settings: one small store, kept in localStorage. */
import { useSyncExternalStore } from "react";
import { BACKS, type CardBack } from "./cards/art";
import type { SuitCount } from "./types/game";

const KEY = "spider:prefs";

/** Table colours, with the browser-chrome colour that matches each. The rest is in index.css. */
export const TABLES = {
  emerald: "#11492f",
  midnight: "#16294b",
  burgundy: "#571a28",
  slate: "#2b323d",
} as const;
export type Table = keyof typeof TABLES;

export const LANGS = { en: "English", tr: "Türkçe" } as const;
export type Lang = keyof typeof LANGS;

export const SUIT_COUNTS: readonly SuitCount[] = [1, 2, 4];

export type Prefs = {
  suits: SuitCount;
  table: Table;
  back: CardBack;
  fourColour: boolean;
  lang: Lang;
};

const defaults = (): Prefs => ({
  suits: 1,
  table: "emerald",
  back: "crimson",
  fourColour: false,
  lang: navigator.language?.toLowerCase().startsWith("tr") ? "tr" : "en",
});

const load = (): Prefs => {
  const prefs = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Prefs>;
    if (SUIT_COUNTS.includes(saved.suits!)) prefs.suits = saved.suits!;
    if (Object.hasOwn(TABLES, saved.table!)) prefs.table = saved.table!;
    if (Object.hasOwn(BACKS, saved.back!)) prefs.back = saved.back!;
    if (Object.hasOwn(LANGS, saved.lang!)) prefs.lang = saved.lang!;
    prefs.fourColour = saved.fourColour === true;
  } catch {
    /* unreadable settings: use the defaults */
  }
  return prefs;
};

let prefs = load();
const listeners = new Set<() => void>();

export const getPrefs = (): Prefs => prefs;

export const setPrefs = (change: Partial<Prefs>): void => {
  prefs = { ...prefs, ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* private mode: settings last until the tab closes */
  }
  listeners.forEach((notify) => notify());
};

const subscribe = (notify: () => void): (() => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const usePrefs = (): Prefs => useSyncExternalStore(subscribe, getPrefs);
