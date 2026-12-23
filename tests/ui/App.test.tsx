import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../../src/ui/App";

describe("App", () => {
  it("sends unknown addresses to the home page", () => {
    window.history.pushState({}, "", "/no-such-page");
    render(<App />);
    expect(screen.getByRole("heading", { name: "Spider Solitaire" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
  });

  it("offers to continue once a game has moves in it", () => {
    window.history.pushState({}, "", "/");
    const first = render(<App />);
    fireEvent.click(screen.getByRole("link", { name: "Start game" }));
    fireEvent.click(first.container.querySelector("[data-stock-remaining]")!);
    first.unmount();

    window.history.pushState({}, "", "/");
    render(<App />);
    expect(screen.getByRole("link", { name: "Continue game" })).toBeInTheDocument();
  });
});
