import { describe, it, expect, beforeEach } from "vitest";
import { dealStockRow, initiateGame } from "../../src/utils/game";
import { clearSavedGame, loadGame, saveGame, saveTime } from "../../src/utils/save";
import type { GameState } from "../../src/types/game";

const dealt = (): GameState => ({ decks: initiateGame(), foundation: [], moveCount: 0 });

describe("saved game", () => {
  beforeEach(() => localStorage.clear());

  it("restores the game, its undo history and the clock", () => {
    const start = dealt();
    const { decks, runs } = dealStockRow(start.decks, 4)!;
    const game: GameState = { decks, foundation: runs, moveCount: 1 };
    saveGame(game, [start]);
    saveTime(75);
    expect(loadGame()).toEqual({ game, history: [start], time: 75 });
  });

  it("returns null when nothing is saved or the save was cleared", () => {
    expect(loadGame()).toBeNull();
    saveGame(dealt(), []);
    clearSavedGame();
    expect(loadGame()).toBeNull();
  });

  it("falls back to 0:00 when the time is missing or unreadable", () => {
    saveGame(dealt(), []);
    expect(loadGame()?.time).toBe(0);
    localStorage.setItem("spider:time", "soon");
    expect(loadGame()?.time).toBe(0);
  });

  it("ignores a corrupt save", () => {
    const { decks, foundation, moveCount } = dealt();
    const packed = decks.map((d) => d.map((c) => c.id));
    const duplicate = packed.map((d) => [...d]);
    duplicate[0][0] = duplicate[1][0];
    for (const bad of [
      "not json",
      "null",
      "{}",
      "[{}]",
      JSON.stringify([{ decks: packed.slice(1), foundation, moveCount }]),
      JSON.stringify([{ decks: duplicate, foundation, moveCount }]),
      JSON.stringify([{ decks: packed, foundation }]),
    ]) {
      localStorage.setItem("spider:game", bad);
      expect(loadGame(), bad.slice(0, 40)).toBeNull();
    }
  });
});
