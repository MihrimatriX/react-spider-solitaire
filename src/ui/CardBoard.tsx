import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  bestTarget,
  dealStockRow,
  initiateGame,
  isDealBlocked,
  listGameHints,
  moveStack,
  type GameHint,
  type MoveResult,
} from "../utils/game";
import CardHolder from "./CardHolder";
import styles from "../styles/CardBoard.module.css";
import Header from "./Header";
import CardBoardBottom from "./CardBoardBottom";
import NewGameDialog from "./NewGameDialog";
import WinDialog from "./WinDialog";
import type { GameState } from "../types/game";
import { clearSavedGame, loadGame, saveGame, saveTime } from "../utils/save";
import { showInfo } from "../utils/toaster";
import { sfx } from "../utils/sound";

/** Game and its undo history live together so every update is one pure transition. */
type Store = { game: GameState; history: GameState[] };

const freshStore = (): Store => ({
  game: { decks: initiateGame(), foundation: [], moveCount: 0 },
  history: [],
});

/** Where each card was on screen before an update, plus a per-card start delay. */
type FlipFrom = Map<number, { x: number; y: number; delay: number }>;

const cardRects = (): FlipFrom => {
  const from: FlipFrom = new Map();
  document.querySelectorAll<HTMLElement>("[data-card-id]").forEach((el) => {
    const r = el.getBoundingClientRect();
    from.set(Number(el.dataset.cardId), { x: r.left, y: r.top, delay: 0 });
  });
  return from;
};

/** FLIP: slide every card that changed place from its old spot to its new one. */
const playFlip = (from: FlipFrom): void => {
  const duration = 300;
  // Cards flying into the bottom row must pass over the board's layer while they travel.
  const raise = new Map<HTMLElement, number>();
  document.querySelectorAll<HTMLElement>("[data-card-id]").forEach((el) => {
    const f = from.get(Number(el.dataset.cardId));
    if (!f || !el.animate) return;
    const r = el.getBoundingClientRect();
    const dx = f.x - r.left;
    const dy = f.y - r.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    el.animate(
      [
        { translate: `${dx}px ${dy}px`, zIndex: 500 },
        { translate: "0px 0px", zIndex: 500 },
      ],
      { duration, delay: f.delay, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" },
    );
    const layer = el.closest<HTMLElement>("[data-raise]");
    if (layer) raise.set(layer, Math.max(raise.get(layer) ?? 0, duration + f.delay));
  });
  raise.forEach((ms, layer) => layer.animate([{ zIndex: 2 }, { zIndex: 2 }], { duration: ms }));
};

const reducedMotion = (): boolean =>
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function CardBoard() {
  const [saved] = useState(loadGame);
  const [{ game, history }, setStore] = useState<Store>(() => saved ?? freshStore());
  const [gameKey, setGameKey] = useState(0);
  // A hint belongs to the position it was computed for; any move makes it stale.
  const [hintState, setHintState] = useState<{ game: GameState; hint: GameHint; n: number }>();
  const [paused, setPaused] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const flipFrom = useRef<FlipFrom | null>(null);
  const dealIn = useRef(!saved);
  const hint = hintState?.game === game ? hintState.hint : null;
  const completed = game.foundation.length;
  const won = completed >= 8;
  const covered = paused && !won;

  const startNewGame = (): void => {
    dealIn.current = true;
    setStore(freshStore());
    setGameKey((prev) => prev + 1);
    setPaused(false);
    setShowWin(false);
    setConfirmNew(false);
    sfx.deal();
  };

  const handleNewGame = (): void => {
    // Only a game with moves in it is worth asking about.
    if (game.moveCount > 0 && !won) setConfirmNew(true);
    else startNewGame();
  };

  useEffect(() => {
    if (won) clearSavedGame();
    else saveGame(game, history);
  }, [game, history, won]);

  useLayoutEffect(() => {
    const from = flipFrom.current;
    flipFrom.current = null;
    if (reducedMotion()) {
      dealIn.current = false;
      return;
    }
    if (!dealIn.current) {
      if (from) playFlip(from);
      return;
    }
    // Fresh deal: every tableau card flies out of the top stock pile, row by row.
    dealIn.current = false;
    const piles = document.querySelectorAll("[data-stock-remaining]");
    const src = piles[piles.length - 1]?.getBoundingClientRect();
    if (!src) return;
    const deal: FlipFrom = new Map();
    let k = 0;
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 10; col++) {
        const card = game.decks[col][row];
        if (card) deal.set(card.id, { x: src.left, y: src.top, delay: k++ * 16 });
      }
    }
    playFlip(deal);
  }, [game]);

  useEffect(() => {
    if (!won) return;
    // Let the last run land in the foundation first.
    const t = window.setTimeout(() => {
      sfx.win();
      setShowWin(true);
    }, 1100);
    return () => window.clearTimeout(t);
  }, [won]);

  // Stop the clock while the tab is in the background.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const commit = (
    result: MoveResult | null,
    from: FlipFrom = cardRects(),
    sound: () => void = sfx.place,
  ): boolean => {
    if (!result) return false;
    // Cleared runs fly to the foundation Ace first, King last.
    result.runs.forEach((run) =>
      run.forEach((c, i) => {
        const f = from.get(c.id);
        if (f) f.delay = 140 + (run.length - 1 - i) * 32;
      }),
    );
    flipFrom.current = from;
    setStore(({ game: prev, history: past }) => ({
      history: [...past, prev],
      game: {
        decks: result.decks,
        foundation: [...prev.foundation, ...result.runs],
        moveCount: prev.moveCount + 1,
      },
    }));
    (result.runs.length ? sfx.complete : sound)();
    return true;
  };

  const handleMove = (from: number, start: number, to: number): boolean =>
    commit(moveStack(game.decks, from, start, to));

  const handleAutoMove = (from: number, start: number): void => {
    const to = bestTarget(game.decks, from, start);
    if (to === undefined) sfx.invalid();
    else handleMove(from, start, to);
  };

  const handleDeal = (index: number): void => {
    const pile = document
      .querySelector(`[data-stock-remaining][data-index="${index}"]`)
      ?.getBoundingClientRect();
    const from = cardRects();
    if (pile) {
      game.decks[10 + index].forEach((c, i) =>
        from.set(c.id, { x: pile.left, y: pile.top, delay: i * 45 }),
      );
    }
    commit(dealStockRow(game.decks, index), from, sfx.deal);
  };

  const handleUndo = (): void => {
    if (!history.length) return;
    flipFrom.current = cardRects();
    setStore((s) =>
      s.history.length
        ? { game: s.history[s.history.length - 1], history: s.history.slice(0, -1) }
        : s,
    );
    sfx.undo();
  };

  const handleHint = (): void => {
    // Pressing Hint again on the same position cycles to the next suggestion.
    const n = hintState?.game === game ? hintState.n + 1 : 0;
    const hints = listGameHints(
      game.decks,
      history.map((s) => s.decks),
    );
    const h = hints[n % hints.length];
    setHintState({ game, hint: h, n });
    showInfo(h.text);
    sfx.hint();
  };

  return (
    <div key={gameKey} className={styles.page}>
      <Header
        completed={completed}
        moveCount={game.moveCount}
        onNewGame={handleNewGame}
        onUndo={handleUndo}
        onHint={handleHint}
        canUndo={history.length > 0}
        paused={paused}
        onPauseChange={setPaused}
        initialTime={gameKey === 0 ? saved?.time : 0}
        onTimeChange={saveTime}
      />
      <main className={styles.table}>
        <div className={styles.board} data-testid="card-board" inert={covered}>
          {game.decks.slice(0, 10).map((deck, index) => (
            <CardHolder
              deck={deck}
              deckIndex={index}
              onMove={handleMove}
              onAutoMove={handleAutoMove}
              hint={hint}
              key={`pile${index}`}
            />
          ))}
        </div>
        <CardBoardBottom
          stockDecks={game.decks.slice(10)}
          foundation={game.foundation}
          blocked={isDealBlocked(game.decks)}
          onDeal={handleDeal}
          highlightDeal={hint?.kind === "deal"}
          inert={covered}
        />
        {covered && (
          <button
            type="button"
            className={styles.pauseOverlay}
            onClick={() => setPaused(false)}
            aria-label="Resume game"
          >
            Paused
            <span>Tap anywhere to resume</span>
          </button>
        )}
      </main>
      {confirmNew && (
        <NewGameDialog onConfirm={startNewGame} onCancel={() => setConfirmNew(false)} />
      )}
      {showWin && (
        <WinDialog
          moves={game.moveCount}
          onPlayAgain={startNewGame}
          onClose={() => setShowWin(false)}
        />
      )}
    </div>
  );
}
