import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import CardBoard from "../../src/ui/CardBoard";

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

  it("deals a new game without asking when no move was made", () => {
    render(<CardBoard />);
    const before = layout();
    newGame();
    expect(screen.queryByText("Start a new game?")).toBeNull();
    expect(layout()).not.toBe(before);
  });

  it("asks before dropping a game in progress", () => {
    vi.useFakeTimers();
    render(<CardBoard />);
    dealRow();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    const before = layout();

    newGame();
    answer("Keep playing");
    expect(screen.queryByText("Start a new game?")).toBeNull();
    expect(layout()).toBe(before);
    expect(screen.getByText("0:03")).toBeInTheDocument();

    newGame();
    answer("Start new game");
    expect(screen.queryByText("Start a new game?")).toBeNull();
    expect(layout()).not.toBe(before);
    expect(moves()).toBe("0");
    expect(screen.getByText("0:00")).toBeInTheDocument();
  });
});
