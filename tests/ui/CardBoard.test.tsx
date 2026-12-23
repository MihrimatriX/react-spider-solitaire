import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import CardBoard from "../../src/ui/CardBoard";
import { getPrefs, setPrefs } from "../../src/prefs";
import { loadGame } from "../../src/utils/save";
import { loadStats } from "../../src/utils/stats";

const tableauCards = () =>
  screen.getByTestId("card-board").querySelectorAll("[data-card-id]").length;

const moves = () => screen.getByText("Moves").nextElementSibling?.textContent;

const layout = () =>
  [...document.querySelectorAll<HTMLElement>("[data-card-id]")].map((el) => el.dataset.cardId).join();

const dealRow = () => fireEvent.click(document.querySelector("[data-stock-remaining]")!);

const newGame = () => fireEvent.click(screen.getByRole("button", { name: "New game" }));

/** jsdom has no modal dialogs: close it the way the browser does when one of its buttons is pressed. */
const answer = (label: string) => {
  const button = screen.getByText<HTMLButtonElement>(label);
  const dialog = button.closest("dialog")!;
  dialog.returnValue = button.value;
  fireEvent(dialog, new Event("close"));
};

describe("CardBoard", () => {
  afterEach(() => {
    vi.useRealTimers();
    setPrefs({ suits: 1 });
  });

  it("deals 54 cards into ten columns", () => {
    render(<CardBoard />);
    expect(screen.getAllByTestId("card-holder")).toHaveLength(10);
    expect(tableauCards()).toBe(54);
    expect(moves()).toBe("0");
  });

  it("deals a stock row, then undoes it", () => {
    const { container } = render(<CardBoard />);
    const piles = container.querySelectorAll("[data-stock-remaining]");
    expect(piles).toHaveLength(5);

    fireEvent.click(piles[piles.length - 1]);
    // A dealt card can complete a run, which leaves the table, so allow for that.
    expect(tableauCards()).toBeGreaterThanOrEqual(64 - 13);
    expect(moves()).toBe("1");
    expect(container.querySelectorAll("[data-stock-remaining]")).toHaveLength(4);

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(tableauCards()).toBe(54);
    expect(moves()).toBe("0");
  });

  it("shows a hint as a toast", () => {
    render(<CardBoard />);
    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(document.querySelector(".toast")?.textContent).toBeTruthy();
  });

  it("pauses behind an overlay and resumes on tap", () => {
    render(<CardBoard />);
    fireEvent.click(screen.getByRole("button", { name: "Pause game" }));
    // Header button and the full-board overlay both resume.
    expect(screen.getAllByRole("button", { name: "Resume game" })).toHaveLength(2);
    fireEvent.click(screen.getByText("Paused"));
    expect(screen.getByRole("button", { name: "Pause game" })).toBeInTheDocument();
  });

  it("takes the board and the stock out of reach while paused", () => {
    render(<CardBoard />);
    const stock = document.querySelector("[data-stock-remaining]")!;
    expect(stock.closest("[inert]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Pause game" }));
    expect(stock.closest("[inert]")).not.toBeNull();
    expect(screen.getByTestId("card-board")).toHaveAttribute("inert");
  });

  it("resumes the saved game, clock and undo history after a reload", () => {
    vi.useFakeTimers();
    const first = render(<CardBoard />);
    const start = layout();
    dealRow();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    const played = layout();
    first.unmount();

    render(<CardBoard />);
    expect(layout()).toBe(played);
    expect(moves()).toBe("1");
    expect(screen.getByText("0:03")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(layout()).toBe(start);
  });

  it("offers a new game, and warns only when there is something to lose", () => {
    render(<CardBoard />);
    const before = layout();
    newGame();
    expect(screen.queryByText(/current game will be lost/)).toBeNull();
    expect(screen.queryByText("Restart this deal")).toBeNull();
    answer("Start new game");
    expect(layout()).not.toBe(before);
    expect(loadStats()[1].played).toBe(0);
  });

  it("keeps, restarts or drops a game in progress", () => {
    vi.useFakeTimers();
    render(<CardBoard />);
    const deal = layout();
    dealRow();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    const played = layout();

    newGame();
    expect(screen.getByText(/current game will be lost/)).toBeInTheDocument();
    answer("Keep playing");
    expect(screen.queryByText("Start new game")).toBeNull();
    expect(layout()).toBe(played);
    expect(screen.getByText("0:03")).toBeInTheDocument();

    newGame();
    answer("Restart this deal");
    expect(layout()).toBe(deal);
    expect(moves()).toBe("0");
    expect(screen.getByText("0:00")).toBeInTheDocument();

    dealRow();
    newGame();
    answer("Start new game");
    expect(layout()).not.toBe(deal);
    expect(moves()).toBe("0");
    // Both games given up count as losses.
    expect(loadStats()[1]).toMatchObject({ played: 2, won: 0 });
  });

  it("deals the difficulty picked in the dialog and remembers it", () => {
    render(<CardBoard />);
    newGame();
    fireEvent.click(screen.getByLabelText(/4 suits/));
    answer("Start new game");
    expect(loadGame()?.game.suits).toBe(4);
    expect(getPrefs().suits).toBe(4);
  });

  it("replaces an untouched deal when another difficulty was chosen on the home page", () => {
    render(<CardBoard />).unmount();
    setPrefs({ suits: 2 });
    render(<CardBoard />);
    expect(loadGame()?.game.suits).toBe(2);
  });
});

/** Card ids are fixed to rank and suit (see makeCard): id % 13 is the rank, A = 0. One suit unless told otherwise. */
const resume = (columns: number[][], { stock = [] as number[], suits = 1, foundation = [] as number[][] } = {}) => {
  const used = new Set([...columns, stock, ...foundation].flat());
  const rest = Array.from({ length: 104 }, (_, id) => id).filter((id) => !used.has(id));
  const decks = [...columns, ...Array.from({ length: 10 - columns.length }, () => []), stock.map((id) => ~id)];
  while (decks.length < 15) decks.push([]);
  localStorage.setItem(
    "spider:game",
    JSON.stringify([
      { suits, decks, foundation: rest.length ? [...foundation, rest] : foundation, moveCount: 10 },
    ]),
  );
  return render(<CardBoard />);
};

const columnOf = (id: number) =>
  document
    .querySelector(`[data-card-id="${id}"]`)
    ?.closest<HTMLElement>("[data-testid=card-holder]")
    ?.dataset.deckIndex;

const cardEl = (id: number) => document.querySelector<HTMLElement>(`[data-card-id="${id}"]`)!;

const run = (copy: number) => Array.from({ length: 13 }, (_, i) => 13 * copy + 12 - i);

const NINE = 8;
const TEN = 9;
const OTHER_TEN = 22;
const KING = 12;

describe("dragging", () => {
  /** Lay the columns out 100px apart; jsdom has no layout of its own. */
  const layOut = () =>
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const column = this.closest<HTMLElement>("[data-deck-index]")?.dataset.deckIndex;
      return new DOMRect(Number(column ?? 0) * 100, 100, column === undefined ? 1000 : 80, 110);
    });

  const drag = (id: number, toX: number, end: "pointerUp" | "pointerCancel" = "pointerUp") => {
    const el = cardEl(id);
    const from = Number(columnOf(id)) * 100 + 40;
    fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: from, clientY: 150 });
    fireEvent.pointerMove(el, { pointerId: 1, clientX: toX, clientY: 150 });
    const lit = [...document.querySelectorAll<HTMLElement>("[data-drop-ok]")].map((h) => h.dataset.deckIndex);
    fireEvent[end](el, { pointerId: 1, clientX: toX, clientY: 150 });
    return lit;
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lights up the columns that take the card and drops it on one", () => {
    layOut();
    resume([[NINE], [TEN], [KING], [OTHER_TEN]]);
    expect(drag(NINE, 340)).toEqual(["1", "3"]);
    expect(columnOf(NINE)).toBe("3");
    expect(moves()).toBe("11");
    expect(document.querySelector("[data-drop-ok], [data-drop-hover]")).toBeNull();
  });

  it("puts the card back after an illegal drop, a drop outside or a cancelled drag", () => {
    layOut();
    resume([[NINE], [TEN], [KING]]);
    drag(NINE, 240);
    drag(NINE, 5000);
    drag(NINE, 140, "pointerCancel");
    expect(columnOf(NINE)).toBe("0");
    expect(moves()).toBe("10");
  });

  it("sends a tapped card to its best spot", () => {
    layOut();
    resume([[NINE], [KING], [TEN]]);
    drag(NINE, 42);
    expect(columnOf(NINE)).toBe("2");
  });
});

describe("keyboard", () => {
  const press = (key: string) => fireEvent.keyDown(document.activeElement ?? document.body, { key });

  it("walks the cards with the arrow keys", () => {
    resume([[TEN, NINE], [KING]]);
    cardEl(NINE).focus();
    press("ArrowUp");
    expect(document.activeElement).toBe(cardEl(TEN));
    press("ArrowUp");
    expect(document.activeElement).toBe(cardEl(TEN));
    press("ArrowDown");
    expect(document.activeElement).toBe(cardEl(NINE));
    press("ArrowRight");
    expect(document.activeElement).toBe(cardEl(KING));
    press("ArrowRight");
    expect(document.activeElement).toHaveAccessibleName("Empty column 3");
    press("ArrowLeft");
    press("ArrowLeft");
    press("ArrowLeft");
    expect(document.activeElement).toHaveAccessibleName("Empty column 10");
  });

  it("sends a card to its best spot with Enter and keeps it focused", () => {
    resume([[NINE], [KING], [TEN]]);
    cardEl(NINE).focus();
    press("Enter");
    expect(columnOf(NINE)).toBe("2");
    expect(document.activeElement).toBe(cardEl(NINE));
  });

  it("picks up with Space, refuses a wrong column, drops on a right one", () => {
    resume([[NINE], [KING], [TEN]]);
    cardEl(NINE).focus();
    press(" ");
    expect(cardEl(NINE)).toHaveAttribute("data-carried", "true");
    press("ArrowRight");
    press(" ");
    expect(columnOf(NINE)).toBe("0");
    expect(screen.getByText("It can't go there.")).toBeInTheDocument();
    press("ArrowRight");
    press(" ");
    expect(columnOf(NINE)).toBe("2");
    expect(screen.getByText("9 of spades moved to column 3.")).toBeInTheDocument();
  });

  it("puts a picked-up card back with Escape", () => {
    resume([[NINE], [TEN]]);
    cardEl(NINE).focus();
    press(" ");
    press("ArrowRight");
    press("Escape");
    expect(document.activeElement).toBe(cardEl(NINE));
    expect(document.querySelector("[data-carried]")).toBeNull();
    expect(moves()).toBe("10");
  });

  it("has shortcuts for the buttons and the stock", () => {
    render(<CardBoard />);
    const start = layout();
    press("d");
    expect(moves()).toBe("1");
    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
    expect(layout()).toBe(start);
    press("p");
    press("d");
    expect(moves()).toBe("0");
    expect(screen.getByText("Paused")).toBeInTheDocument();
    press("p");
    press("d");
    press("u");
    expect(layout()).toBe(start);
    press("n");
    expect(screen.getByText("Start new game")).toBeInTheDocument();
  });

  it("won't deal over an empty column", () => {
    resume([run(0).slice(0, 11)], { stock: [NINE + 13] });
    press("d");
    expect(moves()).toBe("10");
    expect(document.querySelector(".toast")?.textContent).toMatch(/Fill empty columns/);
  });
});

describe("winning", () => {
  it("records the win once, shows the result and can replay the deal", () => {
    vi.useFakeTimers();
    localStorage.setItem("spider:time", "90");
    resume([run(0).slice(0, 12), [0]], { foundation: [1, 2, 3, 4, 5, 6, 7].map(run) });
    const deal = layout();
    cardEl(0).focus();
    fireEvent.keyDown(cardEl(0), { key: "Enter" });
    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect(screen.getByText("You won")).toBeInTheDocument();
    const result = document.querySelector("dialog")!;
    expect(result).toHaveTextContent("1:30");
    expect(result).toHaveTextContent(String(500 - 11 + 800));
    expect(loadStats()[1]).toMatchObject({ played: 1, won: 1, bestTime: 90 });
    expect(loadGame()).toBeNull();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
    expect(screen.getByText("8/8")).toBeInTheDocument();

    answer("Replay this deal");
    expect(layout()).toBe(deal);
    expect(loadStats()[1].played).toBe(1);
    vi.useRealTimers();
  });
});
