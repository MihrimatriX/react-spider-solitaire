/** Draws the cards as SVG: sharp at any size, all four suits, nothing to download. */
import type { CardRank, Suit } from "../types/game";
import { GLYPHS } from "./glyphs";

/** Suit shapes in a 100×100 box centred on 0,0. */
export const SUIT_PATHS: Record<Suit, string> = {
  S: "M0-48C10-30 44-10 44 15C44 30 33 37 23 37C14 37 7 32 3 25C4 35 8 43 17 48H-17C-8 43-4 35-3 25C-7 32-14 37-23 37C-33 37-44 30-44 15C-44-10-10-30 0-48Z",
  H: "M0 46C-10 30-47 10-47-17C-47-34-35-44-23-44C-12-44-4-37 0-27C4-37 12-44 23-44C35-44 47-34 47-17C47 10 10 30 0 46Z",
  D: "M0-50C9-31 21-14 38 0C21 14 9 31 0 50C-9 31-21 14-38 0C-21-14-9-31 0-50Z",
  C: "M0-47A21 21 0 0 1 17-13A21 21 0 1 1 4 21C5 33 9 42 17 47H-17C-9 42-5 33-4 21A21 21 0 1 1-17-13A21 21 0 0 1 0-47Z",
};

type Palette = { ink: string; robe: string; trim: string; hair: string; tint: string };

const PALETTES: Record<Suit, Palette> = {
  S: { ink: "#1c2436", robe: "#2b3c63", trim: "#7f93c4", hair: "#2f2723", tint: "#e4e9f4" },
  H: { ink: "#c4233a", robe: "#a92238", trim: "#ec9aa2", hair: "#7a3a1c", tint: "#fbe7e6" },
  D: { ink: "#c4233a", robe: "#c25a1c", trim: "#2c7f86", hair: "#c98f3c", tint: "#fdeedd" },
  C: { ink: "#1c2436", robe: "#1f6148", trim: "#9cc79f", hair: "#5a3a22", tint: "#e3f1e7" },
};
/** Four-colour deck: diamonds and clubs get inks of their own. */
const FOUR_COLOUR: Partial<Record<Suit, string>> = { D: "#1f6fb8", C: "#1f7a4a" };

const GOLD = "#e3b04b";
const GOLD_DARK = "#a87420";
const SKIN = "#f4d5b7";
const SKIN_DARK = "#dfb490";

const suitAt = (suit: Suit, x: number, y: number, size: number, fill: string, extra = ""): string =>
  `<path transform="translate(${x} ${y})scale(${size / 100})" d="${SUIT_PATHS[suit]}" fill="${fill}"${extra}/>`;

/** Rank with its ink starting at x and its baseline at y. "10" is narrowed to fit the corner. */
const rankAt = (rank: CardRank, x: number, y: number, cap: number, fill: string) => {
  const [width, path] = GLYPHS[rank];
  const sy = cap / 100;
  const sx = rank === "10" ? sy * 0.8 : sy;
  return {
    svg: `<path transform="translate(${x} ${y})scale(${sx.toFixed(3)} ${sy})" d="${path}" fill="${fill}"/>`,
    right: x + width * sx,
  };
};

const L = 27;
const M = 50;
const R = 73;
/** Pip centres for 2-10. */
const PIPS: Partial<Record<CardRank, [x: number, y: number][]>> = {
  "2": [[M, 50], [M, 110]],
  "3": [[M, 46], [M, 80], [M, 114]],
  "4": [[L, 50], [R, 50], [L, 110], [R, 110]],
  "5": [[L, 48], [R, 48], [M, 80], [L, 112], [R, 112]],
  "6": [[L, 46], [R, 46], [L, 80], [R, 80], [L, 114], [R, 114]],
  "7": [[L, 46], [R, 46], [M, 63], [L, 80], [R, 80], [L, 114], [R, 114]],
  "8": [[L, 46], [R, 46], [M, 63], [L, 80], [R, 80], [M, 97], [L, 114], [R, 114]],
  "9": [[L, 44], [R, 44], [L, 68], [R, 68], [M, 80], [L, 92], [R, 92], [L, 116], [R, 116]],
  "10": [[L, 44], [R, 44], [M, 56], [L, 68], [R, 68], [L, 92], [R, 92], [M, 104], [L, 116], [R, 116]],
};

const eyes = (brow: string): string =>
  `<g fill="#2a2320"><circle cx="43.5" cy="68" r="1.7"/><circle cx="56.5" cy="68" r="1.7"/></g>` +
  `<path d="M40 63.6Q43.5 61.6 47 63.4M53 63.4Q56.5 61.6 60 63.6" fill="none" stroke="${brow}" stroke-width="1.4" stroke-linecap="round"/>` +
  `<path d="M50 68.5L48.8 74H51" fill="none" stroke="${SKIN_DARK}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;

const medallion = (suit: Suit, y: number, fill: string): string =>
  `<circle cx="50" cy="${y}" r="6.6" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width=".8"/>${suitAt(suit, 50, y, 8, fill)}`;

const gem = (x: number, y: number, r: number, fill: string): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const king = (suit: Suit, p: Palette): string =>
  `<ellipse cx="50" cy="71" rx="19.5" ry="18" fill="${p.hair}"/>` +
  `<path d="M8 127C10 107 23 98 38 93H62C77 98 90 107 92 127Z" fill="${p.robe}"/>` +
  `<path d="M8 127C10 111 18 103 28 98L36 127ZM92 127C90 111 82 103 72 98L64 127Z" fill="${p.trim}" opacity=".35"/>` +
  `<path d="M28 97C34 110 43 117 50 119C57 117 66 110 72 97L62 90H38Z" fill="#faf5e9"/>` +
  `<path d="M34 101l1.5 4M40 108l1 4M66 101l-1.5 4M60 108l-1 4" stroke="#3a3230" stroke-width="1.6" stroke-linecap="round"/>` +
  `<path d="M36 58H64V72C64 84 57 90 50 90C43 90 36 84 36 72Z" fill="${SKIN}"/>` +
  `<path d="M36 69C35 92 43 103 50 103C57 103 65 92 64 69C61 76 57 77 50 77C43 77 39 76 36 69Z" fill="${p.hair}"/>` +
  `<path d="M46.5 82.5Q50 84.4 53.5 82.5" fill="none" stroke="#e59a86" stroke-width="1.8" stroke-linecap="round"/>` +
  `<path d="M50 77C46 74.4 41 76 38.6 80.4C43.6 81.6 48 80.6 50 78.6C52 80.6 56.4 81.6 61.4 80.4C59 76 54 74.4 50 77Z" fill="${p.hair}" stroke="#0002" stroke-width=".6"/>` +
  eyes(p.hair) +
  `<path d="M33.5 59L29.5 40L41 48.5L50 35L59 48.5L70.5 40L66.5 59Z" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width=".9" stroke-linejoin="round"/>` +
  `<path d="M50 40L58.6 52.5L68.5 44.5L66 56H50Z" fill="#fff" opacity=".22"/>` +
  `<rect x="32.5" y="54.5" width="35" height="6.6" rx="1.6" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width=".9"/>` +
  gem(29.5, 39.5, 2.5, p.robe) + gem(50, 34.6, 2.9, p.robe) + gem(70.5, 39.5, 2.5, p.robe) +
  gem(41, 57.8, 1.6, p.robe) + gem(50, 57.8, 1.9, "#fff8e2") + gem(59, 57.8, 1.6, p.robe) +
  medallion(suit, 117, p.robe);

const queen = (suit: Suit, p: Palette): string =>
  `<path d="M50 45C30 45 27 61 29 78C30 92 25 99 22 108C30 114 70 114 78 108C75 99 70 92 71 78C73 61 70 45 50 45Z" fill="${p.hair}"/>` +
  `<path d="M12 127C14 111 28 103 41 100H59C72 103 86 111 88 127Z" fill="${p.robe}"/>` +
  `<path d="M12 127C13 116 20 109 29 105C33 112 32 121 29 127ZM88 127C87 116 80 109 71 105C67 112 68 121 71 127Z" fill="${p.trim}" opacity=".45"/>` +
  `<path d="M44 84H56V95C59 98 62 99 64 100.6C61 112 39 112 36 100.6C38 99 41 98 44 95Z" fill="${SKIN}"/>` +
  `<path d="M44 90Q50 94.5 56 90V94Q50 98 44 94Z" fill="${SKIN_DARK}" opacity=".6"/>` +
  `<path d="M36 100.6C39 112 61 112 64 100.6" fill="none" stroke="${GOLD}" stroke-width="2.2"/>` +
  `<path d="M37 60C37 50 63 50 63 60V72C63 83 56 90 50 90C44 90 37 83 37 72Z" fill="${SKIN}"/>` +
  `<circle cx="41.5" cy="75.5" r="2.8" fill="#ee9a8c" opacity=".55"/><circle cx="58.5" cy="75.5" r="2.8" fill="#ee9a8c" opacity=".55"/>` +
  eyes(p.hair) +
  `<path d="M40.6 67.2L38.8 65.8M59.4 67.2L61.2 65.8" stroke="#2a2320" stroke-width="1.1" stroke-linecap="round"/>` +
  `<path d="M46 80.4Q48.4 78.6 50 79.8Q51.6 78.6 54 80.4Q50 84.6 46 80.4Z" fill="#c8344a"/>` +
  `<path d="M50 53C42 55 38 61 37 72C32 58 39 48 50 48C61 48 68 58 63 72C62 61 58 55 50 53Z" fill="${p.hair}"/>` +
  `<path d="M34.5 55L32.5 43.5L42 48L50 36L58 48L67.5 43.5L65.5 55Q50 46.5 34.5 55Z" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width=".9" stroke-linejoin="round"/>` +
  gem(32.5, 43, 2.1, "#fff8e2") + gem(50, 35.8, 2.6, "#fff8e2") + gem(67.5, 43, 2.1, "#fff8e2") + gem(50, 46, 2.1, p.robe) +
  medallion(suit, 118.4, p.robe);

const jack = (suit: Suit, p: Palette): string =>
  `<path d="M32 58C29 74 31 86 36 90H64C69 86 71 74 68 58Z" fill="${p.hair}"/>` +
  `<path d="M10 127C12 109 26 100 40 96H50V127Z" fill="${p.robe}"/><path d="M90 127C88 109 74 100 60 96H50V127Z" fill="${p.trim}"/>` +
  `<path d="M50 104V127" stroke="${GOLD}" stroke-width="2"/>` +
  `<path d="M44 84H56V97H44Z" fill="${SKIN_DARK}"/>` +
  `<path d="M37 58H63V73C63 84 56 90 50 90C44 90 37 84 37 73Z" fill="${SKIN}"/>` +
  eyes(p.hair) +
  `<path d="M45.6 80Q50.4 83.6 54.6 79.4" fill="none" stroke="#b9604e" stroke-width="1.7" stroke-linecap="round"/>` +
  `<path d="M36.6 74C36 64 39 60 46 58.6C54 60.6 61 59.6 63.4 74C66 66 65 57 62 54H38C35 57 34 66 36.6 74Z" fill="${p.hair}"/>` +
  `<path d="M34 98C36 93 41 91.6 44 95C46.4 91.6 53.6 91.6 56 95C59 91.6 64 93 66 98C62 103.6 57 102 55 100.6C52.6 104 47.4 104 45 100.6C43 102 38 103.6 34 98Z" fill="#faf5e9" stroke="#d8cdb8" stroke-width=".8"/>` +
  `<path d="M60 49C66 35 80 32 88 37C82 38.6 78 43 69 51Z" fill="#faf5e9" stroke="#cbbfa8" stroke-width=".8"/><path d="M63 49C70 41 78 37.6 86 37.2" fill="none" stroke="#cbbfa8" stroke-width=".9"/>` +
  `<path d="M29 57C26 44 40 37.6 53 39C68 40.6 75 49 71 57C60 51 42 51 29 57Z" fill="${p.robe}"/>` +
  `<path d="M29 57C42 50.6 60 50.6 71 57L70 61C59 55.4 42 55.4 30.4 61Z" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width=".7"/>` +
  gem(63.4, 52.2, 2.6, GOLD) +
  medallion(suit, 114, p.robe);

const COURTS: Partial<Record<CardRank, (suit: Suit, p: Palette) => string>> = { J: jack, Q: queen, K: king };

const court = (suit: Suit, rank: CardRank, p: Palette): string => {
  let pattern = "";
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      pattern += suitAt(suit, 14 + col * 18 + (row % 2) * 9, 38 + row * 18, 8, p.robe);
    }
  }
  return (
    `<clipPath id="c"><rect x="8" y="31" width="84" height="97" rx="5"/></clipPath>` +
    `<g clip-path="url(#c)"><path d="M8 31H92V128H8Z" fill="${p.tint}"/><g opacity=".13">${pattern}</g>${COURTS[rank]!(suit, p)}</g>` +
    `<rect x="8" y="31" width="84" height="97" rx="5" fill="none" stroke="${GOLD}" stroke-width="1.5"/>`
  );
};

const svg = (body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 136" width="300" height="408">${body}</svg>`;

const PAPER =
  `<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffefb"/><stop offset="1" stop-color="#f3efe4"/></linearGradient>` +
  `<rect width="100" height="136" rx="6" fill="url(#p)"/><rect x=".5" y=".5" width="99" height="135" rx="6" fill="none" stroke="#0a2015" stroke-opacity=".18"/>`;

const inkOf = (suit: Suit, fourColour: boolean): string =>
  (fourColour && FOUR_COLOUR[suit]) || PALETTES[suit].ink;

/** The full face: rank and suit side by side on top, so both stay visible in a fanned column. */
const face = (suit: Suit, rank: CardRank, ink: string): string => {
  const corner = rankAt(rank, 8, 23, 17, ink);
  let body = PAPER + corner.svg + suitAt(suit, corner.right + 10.5, 14.5, 16, ink);
  if (rank === "A") {
    body += `<circle cx="50" cy="80" r="37" fill="none" stroke="${ink}" stroke-opacity=".16" stroke-width="1.2"/>` + suitAt(suit, 50, 80, 50, ink);
  } else if (COURTS[rank]) {
    body += court(suit, rank, PALETTES[suit]);
  } else {
    body += PIPS[rank]!.map(([x, y]) => suitAt(suit, x, y, 19, ink)).join("");
  }
  return svg(body);
};

/** For phones, where a card is about 35px wide: one big rank and one big suit. */
const compactFace = (suit: Suit, rank: CardRank, ink: string): string =>
  svg(PAPER + rankAt(rank, 8, 46, 37, ink).svg + suitAt(suit, 74, 28, 32, ink) + suitAt(suit, 50, 94, 58, ink));

export const BACKS = {
  crimson: ["#c8303c", "#7d1420"],
  navy: ["#3b5fa8", "#182a55"],
  emerald: ["#2f8a64", "#0f4630"],
  onyx: ["#4a4a55", "#18181f"],
} as const;
export type CardBack = keyof typeof BACKS;

/** Spider web on a coloured panel. */
const back = (name: CardBack): string => {
  const [light, dark] = BACKS[name];
  const cx = 50;
  const cy = 68;
  const spokes = 12;
  const at = (i: number, r: number): string => {
    const a = ((i + 0.5) / spokes) * 2 * Math.PI;
    return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  };
  let web = "";
  for (let i = 0; i < spokes; i++) {
    web += `M${cx} ${cy}L${at(i, 90)}`;
    for (let r = 13; r < 90; r *= 1.38) web += `M${at(i, r)}Q${at(i + 0.5, r * 0.8)} ${at(i + 1, r)}`;
  }
  const leg = (side: number, y: number, kneeX: number, kneeY: number, footX: number, footY: number): string =>
    `M${cx + side * 2} ${y}L${cx + side * kneeX} ${kneeY}L${cx + side * footX} ${footY}`;
  const legs = [-1, 1]
    .map((s) => leg(s, 66, 8, 58, 11, 50) + leg(s, 67, 11, 63, 16, 58) + leg(s, 69, 11, 72, 16, 79) + leg(s, 70, 8, 77, 10, 87))
    .join("");
  return svg(
    `<radialGradient id="g" cx=".5" cy=".5" r=".75"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient>` +
      `<clipPath id="b"><rect x="5.5" y="5.5" width="89" height="125" rx="4"/></clipPath>` +
      `<rect width="100" height="136" rx="6" fill="#fbf8f0"/><rect x=".5" y=".5" width="99" height="135" rx="6" fill="none" stroke="#0a2015" stroke-opacity=".2"/>` +
      `<g clip-path="url(#b)"><path d="M0 0H100V136H0Z" fill="url(#g)"/><path d="${web}" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width=".9"/></g>` +
      `<rect x="8" y="8" width="84" height="120" rx="3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/>` +
      `<path d="${legs}" fill="none" stroke="#fff6e0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="50" cy="73" rx="5.2" ry="6.8" fill="#fff6e0"/><circle cx="50" cy="64.5" r="3.6" fill="#fff6e0"/><path d="M50 70l2.2 3-2.2 3-2.2-3z" fill="${dark}"/>`,
  );
};

const dataUri = (markup: string): string =>
  `data:image/svg+xml,${markup.replace(/[#%<>"]/g, (c) => (c === '"' ? "'" : encodeURIComponent(c)))}`;

const cache = new Map<string, string>();
const cached = (key: string, draw: () => string): string => {
  let uri = cache.get(key);
  if (!uri) cache.set(key, (uri = dataUri(draw())));
  return uri;
};

export const faceUri = (suit: Suit, rank: CardRank, fourColour = false, compact = false): string =>
  cached(`${suit}${rank}${fourColour}${compact}`, () =>
    (compact ? compactFace : face)(suit, rank, inkOf(suit, fourColour)),
  );

export const backUri = (name: CardBack): string => cached(name, () => back(name));
