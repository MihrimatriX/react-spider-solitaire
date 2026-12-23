import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  bestTarget,
  dealStockRow,
  initiateGame,
  isDealBlocked,
  isValidDescendingRun,
  legalTargets,
  listGameHints,
  moveStack,
  scoreOf,
  type GameHint,
  type MoveResult,
} from "../utils/game";
import CardHolder from "./CardHolder";
import styles from "../styles/CardBoard.module.css";
import Header from "./Header";
import CardBoardBottom from "./CardBoardBottom";
import NewGameDialog from "./NewGameDialog";
import SettingsDialog from "./SettingsDialog";
import WinCascade from "./WinCascade";
import WinDialog from "./WinDialog";
import { cardName, t } from "../i18n";
import { getPrefs, setPrefs } from "../prefs";
import type { GameState, SuitCount } from "../types/game";
import { clearSavedGame, loadGame, saveGame, saveTime, type SavedGame } from "../utils/save";
import { recordLoss, recordWin, type WinSummary } from "../utils/stats";
import { showError, showInfo } from "../utils/toaster";
import { sfx } from "../utils/sound";

/** Game and its undo history live together so every update is one pure transition. */
type Store = { game: GameState; history: GameState[] };

const freshStore = (suits: SuitCount): Store => ({
  game: { suits, decks: initiateGame(suits), foundation: [], moveCount: 0 },
  history: [],
});

/** The saved game, unless it is an untouched deal of another difficulty than the one chosen since. */
const resumable = (): SavedGame | null => {
  const saved = loadGame();
  return saved && (saved.game.moveCount > 0 || saved.game.suits === getPrefs().suits) ? saved : null;
};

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

const holderAt = (col: number): HTMLElement | null =>
  document.querySelector(`[data-testid=card-holder][data-deck-index="${col}"]`);

/** Focus a card in a column: the one at `index`, else the bottom one, else the empty slot. */
const focusColumn = (col: number, index?: number): void => {
  const holder = holderAt(col);
  const cards = holder?.querySelectorAll<HTMLElement>("[data-card-id]");
  (cards?.[index ?? cards.length - 1] ?? holder)?.focus({ preventScroll: true });
};

/** A stack picked up with the keyboard. Like a hint, it belongs to the position it was taken from. */
type Carry = { game: GameState; from: number; start: number };

export default function CardBoard({ onHome }: { onHome?: () => void }) {
  const [saved] = useState(resumable);
  const [{ game, history }, setStore] = useState<Store>(() => saved ?? freshStore(getPrefs().suits));
  const [gameKey, setGameKey] = useState(0);
  // A hint belongs to the position it was computed for; any move makes it stale.
  const [hintState, setHintState] = useState<{ game: GameState; hint: GameHint; n: number }>();
  const [paused, setPaused] = useState(false);
  const [win, setWin] = useState<WinSummary>();
  const [showWin, setShowWin] = useState(false);
  const [dialog, setDialog] = useState<"new" | "settings">();
  const [carryState, setCarry] = useState<Carry>();
  const [announcement, setAnnouncement] = useState("");
  /** Foundation size right after a move cleared a run; the newest pile lights up while it matches. */
  const [clearedAt, setClearedAt] = useState(0);
  const elapsed = useRef(saved?.time ?? 0);
  /** Card to focus once the move made with the keyboard has rendered. */
  const refocus = useRef<{ id: number; col: number } | null>(null);
  const flipFrom = useRef<FlipFrom | null>(null);
  const dealIn = useRef(!saved);
  const hint = hintState?.game === game ? hintState.hint : null;
  const carry = carryState?.game === game ? carryState : undefined;
  const completed = game.foundation.length;
  const won = completed >= 8;
  const covered = paused && !won;

  const inProgress = game.moveCount > 0 && !won;

  const begin = (store: Store): void => {
    if (inProgress) recordLoss(game.suits);
    dealIn.current = true;
    setStore(store);
    setGameKey((prev) => prev + 1);
    setPaused(false);
    setWin(undefined);
    setShowWin(false);
    setDialog(undefined);
    setClearedAt(0);
    sfx.deal();
  };

  const startNewGame = (suits: SuitCount = game.suits): void => {
    setPrefs({ suits });
    begin(freshStore(suits));
  };

  const restartDeal = (): void => begin({ game: history[0] ?? game, history: [] });

  const handleTime = useCallback((seconds: number): void => {
    elapsed.current = seconds;
    saveTime(seconds);
  }, []);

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

  // The moved cards were re-created in their new column, which drops keyboard focus: put it back.
  useLayoutEffect(() => {
    const target = refocus.current;
    refocus.current = null;
    if (!target) return;
    const card = document.querySelector<HTMLElement>(
      `[data-testid=card-holder] [data-card-id="${target.id}"]`,
    );
    if (card) card.focus({ preventScroll: true });
    else focusColumn(target.col); // it was cleared as part of a run
  }, [game]);

  useEffect(() => {
    if (!won) return;
    // Let the last run land in the foundation first.
    const timeout = window.setTimeout(() => {
      sfx.win();
      setShowWin(true);
    }, 1100);
    return () => window.clearTimeout(timeout);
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
    const next: GameState = {
      suits: game.suits,
      decks: result.decks,
      foundation: [...game.foundation, ...result.runs],
      moveCount: game.moveCount + 1,
    };
    setStore({ game: next, history: [...history, game] });
    if (result.runs.length) setClearedAt(next.foundation.length);
    if (next.foundation.length >= 8) {
      setWin(recordWin(next.suits, elapsed.current, next.moveCount, scoreOf(next)));
    }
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

  /** The keyboard's way to the stock: the top pile, with the same refusal as a click. */
  const dealTopPile = (): void => {
    const top = game.decks.slice(10).findLastIndex((pile) => pile.length > 0);
    if (top < 0) return;
    if (isDealBlocked(game.decks)) {
      sfx.invalid();
      showError(t("stock.blocked"));
    } else handleDeal(top);
  };

  const handleUndo = (): void => {
    // A won game is over and counted; undoing it could count it twice.
    if (!history.length || won) return;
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

  /** Arrow keys walk the cards, Enter sends one to its best spot, Space picks up and drops. */
  const handleBoardKey = (e: KeyboardEvent<HTMLElement>): void => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-deck-index]");
    if (!el || e.ctrlKey || e.metaKey || e.altKey) return;
    const col = Number(el.dataset.deckIndex);
    const index = el.dataset.index === undefined ? undefined : Number(el.dataset.index);
    const card = index === undefined ? undefined : game.decks[col][index];

    const moveTo = (from: number, start: number, to: number): boolean => {
      const moved = game.decks[from][start];
      refocus.current = { id: moved.id, col: to };
      if (!handleMove(from, start, to)) {
        refocus.current = null;
        return false;
      }
      setAnnouncement(t("say.dropped", { card: cardName(moved), n: to + 1 }));
      return true;
    };
    const refuse = (): void => {
      sfx.invalid();
      setAnnouncement(t("say.illegal"));
    };
    const putBack = (): void => {
      setCarry(undefined);
      setAnnouncement(t("say.cancelled"));
    };

    switch (e.key) {
      case "ArrowLeft":
        focusColumn((col + 9) % 10);
        break;
      case "ArrowRight":
        focusColumn((col + 1) % 10);
        break;
      case "ArrowUp":
        if (index && !game.decks[col][index - 1].isDown) focusColumn(col, index - 1);
        break;
      case "ArrowDown":
        if (index !== undefined && index < game.decks[col].length - 1) focusColumn(col, index + 1);
        break;
      case "Escape":
        if (!carry) return;
        focusColumn(carry.from, carry.start);
        putBack();
        break;
      case "Enter":
      case " ":
        if (carry) {
          if (col === carry.from) putBack();
          else if (!moveTo(carry.from, carry.start, col)) refuse();
        } else if (index === undefined || !card || !isValidDescendingRun(game.decks[col], index)) {
          refuse();
        } else if (e.key === " ") {
          sfx.pick();
          setCarry({ game, from: col, start: index });
          setAnnouncement(t("say.picked", { card: cardName(card) }));
        } else {
          const to = bestTarget(game.decks, col, index);
          if (to === undefined || !moveTo(col, index, to)) refuse();
        }
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  // Shortcuts. Re-subscribed on every render, so the handlers always see the current game.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent): void => {
      if (e.defaultPrevented || e.altKey || document.querySelector("dialog[open]")) return;
      const key = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (key !== "z" || e.shiftKey || covered) return;
        e.preventDefault();
        handleUndo();
        return;
      }
      if (key === "n") setDialog("new");
      else if (key === "p" && !won) setPaused(!paused);
      else if (covered || won) return;
      else if (key === "u") handleUndo();
      else if (key === "h") handleHint();
      else if (key === "d" && !e.repeat) dealTopPile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div key={gameKey} className={styles.page}>
      <Header
        completed={completed}
        moveCount={game.moveCount}
        score={scoreOf(game)}
        onHome={onHome}
        onSettings={() => setDialog("settings")}
        onNewGame={() => setDialog("new")}
        onUndo={handleUndo}
        onHint={handleHint}
        canUndo={history.length > 0 && !won}
        // The clock also stops while a dialog is open.
        paused={paused || dialog !== undefined}
        onPauseChange={setPaused}
        initialTime={gameKey === 0 ? saved?.time : 0}
        onTimeChange={handleTime}
      />
      <main className={styles.table} data-compact>
        {/* The keys act on the focused card; the group only collects them. */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <div
          className={styles.board}
          data-testid="card-board"
          role="group"
          aria-label={t("board")}
          inert={covered}
          onKeyDown={handleBoardKey}
        >
          {game.decks.slice(0, 10).map((deck, index) => (
            <CardHolder
              deck={deck}
              deckIndex={index}
              onMove={handleMove}
              onAutoMove={handleAutoMove}
              hint={hint}
              carriedFrom={carry?.from === index ? carry.start : undefined}
              dropTargets={(from, start) => legalTargets(game.decks, from, start)}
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
          celebrate={completed > 0 && completed === clearedAt}
          inert={covered}
        />
        {covered && (
          <button
            type="button"
            className={styles.pauseOverlay}
            onClick={() => setPaused(false)}
            aria-label={t("nav.resume")}
          >
            {t("pause.title")}
            <span>{t("pause.text")}</span>
          </button>
        )}
      </main>
      <p className="sr-only" role="status">
        {announcement}
      </p>
      {dialog === "new" && (
        <NewGameDialog
          suits={game.suits}
          inProgress={inProgress}
          onStart={startNewGame}
          onRestart={restartDeal}
          onCancel={() => setDialog(undefined)}
        />
      )}
      {dialog === "settings" && <SettingsDialog onClose={() => setDialog(undefined)} />}
      {showWin && win && (
        <>
          {!reducedMotion() && <WinCascade foundation={game.foundation} />}
          <WinDialog
            summary={win}
            onPlayAgain={() => startNewGame()}
            onReplay={restartDeal}
            onClose={() => setShowWin(false)}
          />
        </>
      )}
    </div>
  );
}
