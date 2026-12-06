import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CardBoard from "../../src/ui/CardBoard";

const tableauCards = () =>
  screen.getByTestId("card-board").querySelectorAll("[data-card-id]").length;

const moves = () => screen.getByText("Moves").nextElementSibling?.textContent;

describe("CardBoard", () => {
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
});
