# Spider Solitaire

Spider Solitaire with one, two or four suits, played in the browser, online or offline, in English or Turkish. It is written in React and TypeScript, built with Vite, and has no backend: the whole game runs on the client, so it can be hosted as static files on GitHub Pages.

Play it here: **https://mihrimatrix.github.io/react-spider-solitaire/**

![Spider Solitaire board](image.png)

## What it is for

The project is a small, complete card game you can open in a browser tab and play without signing up or installing anything. It also works as a reference for a few front-end techniques that come up in games: FLIP animations for cards moving between piles, card faces drawn as SVG in code, sound effects synthesized with the Web Audio API instead of audio files, and game rules kept as pure functions so they can be tested without rendering anything.

## How to play

The game uses 104 cards. You pick the difficulty: one suit (easy), two suits (medium) or four suits (hard). At the start, ten columns are dealt face down with the top card turned up (the first four columns get six cards, the rest get five). The remaining 50 cards wait in five stock piles of ten.

1. Build descending runs in the columns, King down to Ace.
2. A card can go on any card one rank higher, whatever its suit. A stack moves together only if it is one unbroken descending run of a single suit.
3. Drag a stack (the columns that take it light up), or tap it and the game sends it to the best spot it can find.
4. Any run can go into an empty column.
5. Clicking the stock deals one face-up card onto each column. You can't deal while a column is empty, unless fewer than ten cards are left on the table and the gaps could never be filled.
6. A finished King-to-Ace run of one suit leaves the table on its own and goes to the foundation. Clear eight runs to win.

The top bar has Home, New game, Undo, Hint, Settings, a sound toggle and Pause, plus counters for completed sets, score, moves and time. The score starts at 500, drops by one per move and gains 100 per finished run. Hint highlights a suggested move; pressing it again shows the next suggestion. It leaves out moves that would only take you in circles. Undo goes back one move at a time all the way to the deal. The clock stops when you pause, open a dialog or switch to another tab. New game lets you change the difficulty or restart the same deal, and warns you if a game is in progress; giving one up counts as a loss. With "reduce motion" turned on in the OS, cards skip their animations.

Settings has four table colours, four card backs, a four-colour deck (blue diamonds, green clubs) and the language, which follows the browser until you choose one.

The game, its undo history, the clock, your settings and your records per difficulty are kept in `localStorage`, so you can refresh or close the tab and pick up where you left off. After the first visit the game also works without a connection and can be installed as an app.

### Keyboard

| Key | What it does |
| --- | --- |
| Arrow keys | Move between cards and columns |
| Enter | Send the focused card to its best spot |
| Space | Pick up the focused stack, then drop it on another column; Esc puts it back |
| U or Ctrl+Z, H, D | Undo, hint, deal a row |
| N, P | New game, pause |

## Running it locally

You need Node.js 22.22 or newer (the minimum for React Router 8 and jsdom 31).

```bash
git clone https://github.com/MihrimatriX/react-spider-solitaire.git
cd react-spider-solitaire
npm install
npm run dev
```

The dev server opens at http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type check (TypeScript 7) |
| `npm run lint` | Lint with Oxlint |
| `npm test` | Vitest in watch mode |
| `npx vitest run` | Run the tests once |
| `npm run test:coverage` | Tests with a coverage report |

## Deploying

### GitHub Pages

`.github/workflows/deploy.yml` deploys the site on every push to `main`. It lints, type-checks, runs the tests, builds, and publishes `dist/` to Pages. To turn it on for a fork, go to Settings → Pages and set the source to "GitHub Actions".

The workflow passes the Pages URL to the build as `VITE_SITE_URL`. Vite takes its `base` path from that URL (`/react-spider-solitaire/` here), so assets and routes work under the repository subpath. The same value fills in the canonical link, Open Graph tags and `sitemap.xml`. Pages has no server rewrites, so the build also copies `index.html` to `404.html`; opening `/game` directly then still loads the app.

`.github/workflows/ci.yml` runs the same checks on every pull request, without deploying.

### Docker

The image builds the app with Node and serves `dist/` with `serve` on port 3000.

```bash
docker build -t spider-solitaire --build-arg VITE_SITE_URL=https://your-domain.com .
docker run -d -p 3000:3000 --name spider-solitaire spider-solitaire
```

`docker-compose.yml` publishes the container on port 4141 and joins an external network called `proxy-network`, which is meant for a reverse proxy. Create that network first (`docker network create proxy-network`) or remove the `networks` section, then run `docker compose up -d`.

Leave `VITE_SITE_URL` empty if you don't need absolute URLs for SEO; the app then runs from `/`. See `.env.example`.

## Project structure

```text
src/
  index.tsx              entry point, mounts <App /> in StrictMode
  seo.ts                 page titles and descriptions per route
  i18n.ts                all interface text, English and Turkish
  prefs.ts               settings store (difficulty, table, card back, language)
  types/game.ts          Card and GameState types
  cards/
    art.ts               draws the card faces and backs as SVG
    glyphs.ts            outlines of the rank characters
    styles.ts            turns the art into a stylesheet keyed by data-face
  utils/
    game.ts              rules: deal, move validation, completed runs, stock, hints
    save.ts              saves and restores the game in localStorage
    stats.ts             wins, streaks and records per difficulty
    sound.ts             Web Audio sound effects and the mute setting
    toaster.ts           small DOM toasts for hints and errors
  ui/
    App.tsx              router: "/" is the home page, "/game" is the board, anything else goes home
    Home.tsx             landing page: difficulty, records and the rules
    StatsTable.tsx       records per difficulty
    CardBoard.tsx        game state, undo history, animations, keyboard, pause
    Header.tsx           buttons, timer, score, move and set counters
    CardHolder.tsx       one tableau column
    Card.tsx             a single card; pointer dragging and tap-to-move
    CardBoardBottom.tsx  stock piles and the foundation
    StockCards.tsx       a stock pile you click to deal
    Dialog.tsx           native modal <dialog> the ones below are built on
    NewGameDialog.tsx    difficulty, restart, and a warning before a game is dropped
    SettingsDialog.tsx   table, card back, language and the list of keys
    WinDialog.tsx        result shown when all eight runs are done
    WinCascade.tsx       the bouncing cards behind it
    Choice.tsx           radio buttons drawn as tiles; SuitChoice.tsx is the difficulty picker
    icons.tsx            line icons
    Seo.tsx              updates the title and description on route change
  styles/                CSS Modules, one per component
public/
  sw.js                  service worker for offline play; the build fills in its file list
  icons/                 app icons
tests/
  cards.ts               helpers for building test positions
  i18n.test.ts           languages and settings
  utils/                 rules, hints, the saved game and statistics
  ui/                    App, CardBoard, Card, Header and Seo components
  setup.ts               jest-dom matchers, clears localStorage between tests
```

Game state lives in `CardBoard.tsx` as `{ game, history }`. Every move calls a pure function from `utils/game.ts` (`moveStack`, `dealStockRow`), which returns new columns and any runs it cleared. The board pushes the previous state onto `history`, and that is all Undo needs. After each move the same pair is written to `localStorage` by `utils/save.ts`. Before each update, the board records where every card sits on screen. After the update it animates each card from its old position to its new one (the FLIP technique), so the rules never have to know about animation.

## Built with

React 19, TypeScript 7, Vite 8, React Router 8, CSS Modules, Oxlint, and Vitest 5 with React Testing Library. There are no other runtime dependencies. The rank characters on the cards are outlines from [Bree Serif](https://fonts.google.com/specimen/Bree+Serif) (SIL Open Font License 1.1).
