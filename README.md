# Spider Solitaire

A one-suit Spider Solitaire you play in the browser. It is written in React and TypeScript, built with Vite, and has no backend: the whole game runs on the client, so it can be hosted as static files on GitHub Pages.

Play it here: **https://mihrimatrix.github.io/react-spider-solitaire/**

![Spider Solitaire board](image.png)

## What it is for

The project is a small, complete card game you can open in a browser tab and play without signing up or installing anything. It also works as a reference for a few front-end techniques that come up in games: FLIP animations for cards moving between piles, sound effects synthesized with the Web Audio API instead of audio files, and game rules kept as pure functions so they can be tested without rendering anything.

## How to play

The game uses two decks of a single suit, 104 cards in total. At the start, ten columns are dealt face down with the top card turned up (the first four columns get six cards, the rest get five). The remaining 50 cards wait in five stock piles of ten.

1. Build descending runs in the columns, King down to Ace.
2. You can move a face-up stack only if it is one unbroken descending run.
3. Drag a stack onto a card one rank higher, or tap it and the game sends it to the best spot it can find.
4. Any run can go into an empty column.
5. Clicking the stock deals one face-up card onto each column. You can't deal while a column is empty, unless fewer than ten cards are left on the table and the gaps could never be filled.
6. A finished King-to-Ace run leaves the table on its own and goes to the foundation. Clear eight runs to win.

The top bar has New game, Undo, Hint, a sound toggle and Pause, plus counters for completed sets, moves and time. Hint highlights a suggested move; pressing it again shows the next suggestion. It leaves out moves that would only take you in circles. Undo goes back one move at a time all the way to the deal. The clock stops when you pause or switch to another tab. New game asks first if you have already made a move. With "reduce motion" turned on in the OS, cards skip their animations.

The game, its undo history, the clock and the sound setting are kept in `localStorage`, so you can refresh or close the tab and pick up where you left off.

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
| `npm test` | Vitest in watch mode |
| `npx vitest run` | Run the tests once |
| `npm run test:coverage` | Tests with a coverage report |

## Deploying

### GitHub Pages

`.github/workflows/deploy.yml` deploys the site on every push to `main`. It type-checks, runs the tests, builds, and publishes `dist/` to Pages. To turn it on for a fork, go to Settings → Pages and set the source to "GitHub Actions".

The workflow passes the Pages URL to the build as `VITE_SITE_URL`. Vite takes its `base` path from that URL (`/react-spider-solitaire/` here), so assets and routes work under the repository subpath. The same value fills in the canonical link, Open Graph tags and `sitemap.xml`. Pages has no server rewrites, so the build also copies `index.html` to `404.html`; opening `/game` directly then still loads the app.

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
  types/game.ts          Card and GameState types
  utils/
    game.ts              rules: deal, move validation, completed runs, stock, hints
    save.ts              saves and restores the game in localStorage
    sound.ts             Web Audio sound effects and the mute setting
    toaster.ts           small DOM toasts for hints and errors
  ui/
    App.tsx              router: "/" is the home page, "/game" is the board, anything else goes home
    Home.tsx             landing page with the rules
    CardBoard.tsx        game state, undo history, animations, pause
    Header.tsx           buttons, timer, move and set counters
    CardHolder.tsx       one tableau column
    Card.tsx             a single card; pointer dragging and tap-to-move
    CardBoardBottom.tsx  stock piles and the foundation
    StockCards.tsx       a stock pile you click to deal
    NewGameDialog.tsx    asks before a game in progress is dropped
    WinDialog.tsx        native <dialog> shown when all eight runs are done
    Seo.tsx              updates the title and description on route change
  styles/                CSS Modules, one per component
public/assets/game/      card images
tests/
  utils/                 rules, hints and the saved game
  ui/                    App, CardBoard, Card, Header and Seo components
  setup.ts               jest-dom matchers, clears localStorage between tests
```

Game state lives in `CardBoard.tsx` as `{ game, history }`. Every move calls a pure function from `utils/game.ts` (`moveStack`, `dealStockRow`), which returns new columns and any runs it cleared. The board pushes the previous state onto `history`, and that is all Undo needs. After each move the same pair is written to `localStorage` by `utils/save.ts`. Before each update, the board records where every card sits on screen. After the update it animates each card from its old position to its new one (the FLIP technique), so the rules never have to know about animation.

## Built with

React 19, TypeScript 7, Vite 8, React Router 8, CSS Modules, and Vitest 5 with React Testing Library. There are no other runtime dependencies.
