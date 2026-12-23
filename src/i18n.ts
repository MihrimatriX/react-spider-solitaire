/** Interface text in English and Turkish. App re-renders everything when the language changes. */
import { getPrefs } from "./prefs";
import type { Card, CardRank, Suit } from "./types/game";

const en = {
  "home.subtitle": "Ten columns, eight runs from King down to Ace. One suit to relax, four to sweat.",
  "home.start": "Start game",
  "home.continue": "Continue game",
  "home.progress": "{suits} · {moves} moves · {time}",
  "home.howTo": "How to play",
  "rule.1": "Build descending runs in each column, King high down to Ace.",
  "rule.2": "A card can go on any card one rank higher, but a stack moves only if it is one unbroken run of a single suit.",
  "rule.3": "Drag a stack, or tap it to send it to the best spot.",
  "rule.4": "Any run can go into an empty column.",
  "rule.5": "Deal from the stock when no column is empty: one card lands on each column.",
  "rule.6": "Clear eight single-suit King-to-Ace runs to win.",

  "suits.legend": "Difficulty",
  "suits.1": "1 suit",
  "suits.2": "2 suits",
  "suits.4": "4 suits",
  "level.1": "Easy",
  "level.2": "Medium",
  "level.4": "Hard",

  "stats.title": "Your record",
  "stats.won": "Won",
  "stats.streak": "Best streak",
  "stats.time": "Best time",
  "stats.score": "Best score",

  "nav.home": "Home",
  "nav.new": "New game",
  "nav.undo": "Undo",
  "nav.hint": "Hint",
  "nav.hintTitle": "Highlight a suggested move",
  "nav.settings": "Settings",
  "nav.mute": "Mute sounds",
  "nav.unmute": "Unmute sounds",
  "nav.pause": "Pause game",
  "nav.resume": "Resume game",
  "nav.finished": "Game finished",
  "stat.sets": "Sets",
  "stat.score": "Score",
  "stat.moves": "Moves",
  "stat.time": "Time",

  "pause.title": "Paused",
  "pause.text": "Tap anywhere to resume",

  "new.title": "New game",
  "new.warning": "Your current game will be lost and counts as a loss.",
  "new.cancel": "Keep playing",
  "new.restart": "Restart this deal",
  "new.start": "Start new game",

  "win.title": "You won",
  "win.text": "All eight runs are complete.",
  "win.bestTime": "New best time!",
  "win.bestScore": "New best score!",
  "win.streak": "Win streak: {n}",
  "win.again": "Play again",
  "win.replay": "Replay this deal",
  "close": "Close",

  "set.title": "Settings",
  "set.table": "Table",
  "set.back": "Card back",
  "set.fourColour": "Four-colour deck",
  "set.fourColourText": "Blue diamonds and green clubs, easier to tell apart",
  "set.lang": "Language",
  "set.keys": "Keyboard",
  "table.emerald": "Emerald",
  "table.midnight": "Midnight",
  "table.burgundy": "Burgundy",
  "table.slate": "Slate",
  "back.crimson": "Crimson",
  "back.navy": "Navy",
  "back.emerald": "Emerald",
  "back.onyx": "Onyx",
  "key.arrows": "Move between cards",
  "key.enter": "Send to the best spot",
  "key.space": "Pick up, then drop",
  "key.undo": "Undo",
  "key.hint": "Hint",
  "key.deal": "Deal a row",
  "key.new": "New game",
  "key.pause": "Pause",
  "key.spaceName": "Space",

  "board": "Cards on the table",
  "card.down": "Face-down card",
  "card.name": "{rank} of {suit}",
  "column.empty": "Empty column {n}",
  "suit.S": "spades",
  "suit.H": "hearts",
  "suit.D": "diamonds",
  "suit.C": "clubs",
  "rank.A": "Ace",
  "rank.J": "Jack",
  "rank.Q": "Queen",
  "rank.K": "King",
  "foundation": "{n} of 8 sets complete",

  "stock.deal": "Deal one face-up card to each column ({size} in this pile, {remaining} stock pile(s) left)",
  "stock.blocked": "Fill empty columns before dealing.",

  "say.picked": "Picked up {card}. Choose a column with the arrow keys, Space to drop, Escape to cancel.",
  "say.dropped": "{card} moved to column {n}.",
  "say.cancelled": "Put back.",
  "say.illegal": "It can't go there.",

  "hint.move": "Move {card} onto {onto} (column {from} → column {to}).",
  "hint.moveMore": "Move {card} and {more} more onto {onto} (column {from} → column {to}).",
  "hint.emptySpace": "an empty space",
  "hint.reveals": "Turns a hidden card up.",
  "hint.clears": "Clears the column.",
  "hint.complete": "Column {n} has a full King-to-Ace run — it clears after your next move.",
  "hint.fill": "Fill empty columns before you can deal from the stock.",
  "hint.deal": "No useful tableau move — deal a row from the stock.",
  "hint.stuck": "No useful move left — try Undo or a different stack, or start a New Game.",
};

export type TextKey = keyof typeof en;

const tr: Record<TextKey, string> = {
  "home.subtitle": "On sütun, Papazdan Asa sekiz seri. Dinlenmek için tek takım, terlemek için dört.",
  "home.start": "Oyuna başla",
  "home.continue": "Oyuna devam et",
  "home.progress": "{suits} · {moves} hamle · {time}",
  "home.howTo": "Nasıl oynanır",
  "rule.1": "Sütunlarda Papazdan (K) Asa (A) doğru azalan seriler kur.",
  "rule.2": "Bir kart, bir büyüğü olan her kartın üstüne konabilir. Birden çok kart ise yalnızca aynı takımdan kesintisiz bir seriyse birlikte taşınır.",
  "rule.3": "Kartları sürükle ya da dokun, en uygun yere kendisi gitsin.",
  "rule.4": "Boş sütuna istediğin seriyi koyabilirsin.",
  "rule.5": "Boş sütun yokken desteden dağıt: her sütuna bir kart gelir.",
  "rule.6": "Kazanmak için aynı takımdan sekiz K–A serisini tamamla.",

  "suits.legend": "Zorluk",
  "suits.1": "1 takım",
  "suits.2": "2 takım",
  "suits.4": "4 takım",
  "level.1": "Kolay",
  "level.2": "Orta",
  "level.4": "Zor",

  "stats.title": "İstatistiklerin",
  "stats.won": "Kazanılan",
  "stats.streak": "En uzun seri",
  "stats.time": "En iyi süre",
  "stats.score": "En iyi puan",

  "nav.home": "Ana sayfa",
  "nav.new": "Yeni oyun",
  "nav.undo": "Geri al",
  "nav.hint": "İpucu",
  "nav.hintTitle": "Önerilen hamleyi göster",
  "nav.settings": "Ayarlar",
  "nav.mute": "Sesi kapat",
  "nav.unmute": "Sesi aç",
  "nav.pause": "Oyunu duraklat",
  "nav.resume": "Oyuna dön",
  "nav.finished": "Oyun bitti",
  "stat.sets": "Seri",
  "stat.score": "Puan",
  "stat.moves": "Hamle",
  "stat.time": "Süre",

  "pause.title": "Duraklatıldı",
  "pause.text": "Devam etmek için herhangi bir yere dokun",

  "new.title": "Yeni oyun",
  "new.warning": "Şu anki oyunun silinir ve kayıp sayılır.",
  "new.cancel": "Oyuna dön",
  "new.restart": "Bu eli baştan oyna",
  "new.start": "Yeni oyun başlat",

  "win.title": "Kazandın",
  "win.text": "Sekiz serinin hepsi tamam.",
  "win.bestTime": "Yeni en iyi süre!",
  "win.bestScore": "Yeni en iyi puan!",
  "win.streak": "Üst üste galibiyet: {n}",
  "win.again": "Tekrar oyna",
  "win.replay": "Bu eli baştan oyna",
  "close": "Kapat",

  "set.title": "Ayarlar",
  "set.table": "Masa",
  "set.back": "Kart arkası",
  "set.fourColour": "Dört renkli deste",
  "set.fourColourText": "Karo mavi, sinek yeşil olur; ayırt etmesi kolaylaşır",
  "set.lang": "Dil",
  "set.keys": "Klavye",
  "table.emerald": "Zümrüt",
  "table.midnight": "Gece",
  "table.burgundy": "Bordo",
  "table.slate": "Antrasit",
  "back.crimson": "Kırmızı",
  "back.navy": "Lacivert",
  "back.emerald": "Yeşil",
  "back.onyx": "Siyah",
  "key.arrows": "Kartlar arasında gez",
  "key.enter": "En uygun yere gönder",
  "key.space": "Al, sonra bırak",
  "key.undo": "Geri al",
  "key.hint": "İpucu",
  "key.deal": "Desteden dağıt",
  "key.new": "Yeni oyun",
  "key.pause": "Duraklat",
  "key.spaceName": "Boşluk",

  "board": "Masadaki kartlar",
  "card.down": "Kapalı kart",
  "card.name": "{suit} {rank}",
  "column.empty": "Boş sütun {n}",
  "suit.S": "Maça",
  "suit.H": "Kupa",
  "suit.D": "Karo",
  "suit.C": "Sinek",
  "rank.A": "As",
  "rank.J": "Vale",
  "rank.Q": "Kız",
  "rank.K": "Papaz",
  "foundation": "8 seriden {n} tanesi tamam",

  "stock.deal": "Her sütuna bir açık kart dağıt (bu yığında {size} kart, geriye {remaining} yığın kaldı)",
  "stock.blocked": "Dağıtmadan önce boş sütunları doldur.",

  "say.picked": "{card} alındı. Ok tuşlarıyla sütun seç, Boşluk ile bırak, Escape ile vazgeç.",
  "say.dropped": "{card}, {n}. sütuna taşındı.",
  "say.cancelled": "Geri bırakıldı.",
  "say.illegal": "Oraya konamaz.",

  "hint.move": "{card} kartını şuraya taşı: {onto} ({from}. sütun → {to}. sütun).",
  "hint.moveMore": "{card} ve altındaki {more} kartı şuraya taşı: {onto} ({from}. sütun → {to}. sütun).",
  "hint.emptySpace": "boş sütun",
  "hint.reveals": "Kapalı bir kart açılır.",
  "hint.clears": "Sütun boşalır.",
  "hint.complete": "{n}. sütunda tam bir K–A serisi var, sonraki hamlende toplanır.",
  "hint.fill": "Desteden dağıtmak için önce boş sütunları doldur.",
  "hint.deal": "Masada işe yarar hamle kalmadı, desteden dağıt.",
  "hint.stuck": "İşe yarar hamle kalmadı. Geri almayı dene ya da yeni oyun başlat.",
};

const TEXT = { en, tr };

/** Text for `key` in the current language, with {placeholders} filled in. */
export const t = (key: TextKey, values: Record<string, string | number> = {}): string =>
  TEXT[getPrefs().lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ""));

const GLYPH: Record<Suit, string> = { S: "♠", H: "♥", D: "♦", C: "♣" };

/** Short form for hints: 10♥ */
export const cardShort = ({ rank, suit }: Card): string => `${rank}${GLYPH[suit]}`;

const NAMED: Partial<Record<CardRank, TextKey>> = { A: "rank.A", J: "rank.J", Q: "rank.Q", K: "rank.K" };

/** Spoken form: "Queen of hearts" */
export const cardName = ({ rank, suit }: Card): string =>
  t("card.name", { rank: NAMED[rank] ? t(NAMED[rank]) : rank, suit: t(`suit.${suit}`) });

export const formatTime = (s: number): string => {
  const mm = String(Math.floor((s % 3600) / 60));
  const ss = String(s % 60).padStart(2, "0");
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm.padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
};
