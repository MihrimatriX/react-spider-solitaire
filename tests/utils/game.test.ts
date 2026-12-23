import { describe, it, expect } from "vitest";
import {
  initiateGame,
  getRank,
  isValidMove,
  checkCompletedSet,
  isValidDescendingRun,
  bestTarget,
  legalTargets,
  scoreOf,
  listGameHints,
  tableauHasEmptyColumn,
  dealStockRow,
  moveStack,
} from "../../src/utils/game";
import type { Card, CardRank } from "../../src/types/game";
import { board, card, col } from "../cards";

const findGameHint = (decks: Card[][], skip = 0) => {
  const hints = listGameHints(decks);
  return hints[skip % hints.length];
};

describe("Game Utils", () => {
  describe("initiateGame", () => {
    it("should create a game with correct number of cards", () => {
      const game = { decks: initiateGame() };

      expect(game.decks.flat()).toHaveLength(104); // 8 decks * 13 cards
      expect(game.decks).toHaveLength(15); // 10 columns + 5 stock piles
    });

    it("should have correct card distribution", () => {
      const game = { decks: initiateGame() };

      // First 4 columns should have 6 cards each
      for (let i = 0; i < 4; i++) {
        expect(game.decks[i]).toHaveLength(6);
      }

      // Next 6 columns should have 5 cards each
      for (let i = 4; i < 10; i++) {
        expect(game.decks[i]).toHaveLength(5);
      }

      // Stock piles should have 10 cards each
      for (let i = 10; i < 15; i++) {
        expect(game.decks[i]).toHaveLength(10);
      }
    });

    it("should have only the top card face up in each column", () => {
      const game = { decks: initiateGame() };

      // Only first 10 decks (game columns) should have face-up cards
      for (const deck of game.decks.slice(0, 10)) {
        expect(deck[deck.length - 1].isDown).toBe(false);
        expect(deck.slice(0, -1).every((c) => c.isDown)).toBe(true);
      }

      // Stock piles (decks 10-14) should all be face down
      for (let i = 10; i < 15; i++) {
        const deck = game.decks[i];
        deck.forEach((c) => {
          expect(c.isDown).toBe(true);
        });
      }
    });

    it("should have all 13 ranks represented 8 times each", () => {
      const game = { decks: initiateGame() };
      const rankCounts: Record<string, number> = {};

      game.decks.flat().forEach((c) => {
        rankCounts[c.rank] = (rankCounts[c.rank] || 0) + 1;
      });

      const expectedRanks = [
        "A",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
        "J",
        "Q",
        "K",
      ];
      expectedRanks.forEach((rank) => {
        expect(rankCounts[rank]).toBe(8);
      });
    });
  });

  describe("getRank", () => {
    it("should return correct numeric values for face cards", () => {
      expect(getRank("A")).toBe(1);
      expect(getRank("J")).toBe(11);
      expect(getRank("Q")).toBe(12);
      expect(getRank("K")).toBe(13);
    });

    it("should return correct numeric values for number cards", () => {
      expect(getRank("2")).toBe(2);
      expect(getRank("5")).toBe(5);
      expect(getRank("10")).toBe(10);
    });

    it("should handle edge cases", () => {
      expect(getRank("0")).toBe(0);
      expect(getRank("15")).toBe(0);
    });
  });

  describe("isValidMove", () => {
    it("should allow any face-up card onto an empty column", () => {
      expect(isValidMove(card("K"), null)).toBe(true);
      expect(isValidMove(card("Q"), null)).toBe(true);
      expect(isValidMove(card("A"), null)).toBe(true);
      expect(isValidMove(card("7"), null)).toBe(true);
    });

    it("should not allow face-down card onto empty column", () => {
      expect(isValidMove(card("Q", true), null)).toBe(false);
    });

    it("should not allow moving to face-down card", () => {
      const selectedCard: Card = card("Q");
      const targetCard: Card = card("K", true);

      expect(isValidMove(selectedCard, targetCard)).toBe(false);
    });

    it("should allow valid descending sequence", () => {
      const selectedCard: Card = card("Q");
      const targetCard: Card = card("K");

      expect(isValidMove(selectedCard, targetCard)).toBe(true);
    });

    it("should not allow invalid sequence", () => {
      const selectedCard: Card = card("K");
      const targetCard: Card = card("Q");

      expect(isValidMove(selectedCard, targetCard)).toBe(false);
    });

    it("should not allow same rank", () => {
      const selectedCard: Card = card("Q");
      const targetCard: Card = card("Q");

      expect(isValidMove(selectedCard, targetCard)).toBe(false);
    });

    it("should handle edge cases", () => {
      const selectedCard: Card = card("A");
      const targetCard: Card = card("2");

      expect(isValidMove(selectedCard, targetCard)).toBe(true);
    });
  });

  describe("checkCompletedSet", () => {
    it("should return null for deck with less than 13 face-up cards", () => {
      const deck: Card[] = [
        card("K"),
        card("Q"),
        card("J"),
      ];

      expect(checkCompletedSet(deck)).toBeNull();
    });

    it("should return null when no valid set exists", () => {
      const deck = [
        card("K"),
        card("Q"),
        card("J"),
        card("10"),
        card("9"),
        card("8"),
        card("7"),
        card("6"),
        card("5"),
        card("4"),
        card("3"),
        card("2"),
        card("5"), // Sıralamayı bozan kart
      ];

      expect(checkCompletedSet(deck)).toBeNull();
    });

    it("should return valid set when complete sequence exists", () => {
      const deck: Card[] = [
        card("K"),
        card("Q"),
        card("J"),
        card("10"),
        card("9"),
        card("8"),
        card("7"),
        card("6"),
        card("5"),
        card("4"),
        card("3"),
        card("2"),
        card("A"),
      ];

      const result = checkCompletedSet(deck);
      expect(result).not.toBeNull();
      expect(result!.cards).toHaveLength(13);
      expect(result!.cards[0].rank).toBe("K");
      expect(result!.cards[12].rank).toBe("A");
    });

    it("should report startIndex matching slice position in deck", () => {
      const deck: Card[] = [
        card("5", true),
        card("5", true),
        card("K"),
        card("Q"),
        card("J"),
        card("10"),
        card("9"),
        card("8"),
        card("7"),
        card("6"),
        card("5"),
        card("4"),
        card("3"),
        card("2"),
        card("A"),
      ];
      const result = checkCompletedSet(deck);
      expect(result?.startIndex).toBe(2);
    });
  });

  describe("isValidDescendingRun", () => {
    it("accepts a single face-up card", () => {
      const d: Card[] = [card("7")];
      expect(isValidDescendingRun(d, 0)).toBe(true);
    });

    it("rejects broken order", () => {
      const d: Card[] = [
        card("K"),
        card("7"),
      ];
      expect(isValidDescendingRun(d, 0)).toBe(false);
    });

    it("accepts K–Q–J", () => {
      const d: Card[] = [
        card("K"),
        card("Q"),
        card("J"),
      ];
      expect(isValidDescendingRun(d, 0)).toBe(true);
    });
  });

  describe("findGameHint", () => {
    const empty15 = (): Card[][] => Array.from({ length: 15 }, () => []);

    it("prioritizes a full K→A column", () => {
      const ranks = [
        "K",
        "Q",
        "J",
        "10",
        "9",
        "8",
        "7",
        "6",
        "5",
        "4",
        "3",
        "2",
        "A",
      ] as const;
      const decks = empty15();
      decks[0] = ranks.map((rank) => card(rank));
      const h = findGameHint(decks);
      expect(h.kind).toBe("complete");
      expect(h.text).toContain("Column 1");
    });

    it("suggests a legal column move", () => {
      const decks = empty15();
      decks[0] = [card("K")];
      decks[1] = [card("Q")];
      const h = findGameHint(decks);
      expect(h.kind).toBe("move");
      expect(h.text).toMatch(/column 2.*column 1/i);
    });

    it("suggests deal when no moves remain and stock has cards", () => {
      const decks = empty15();
      for (let i = 0; i < 10; i++) {
        decks[i] = [card("6")];
      }
      decks[10] = [card("A", true)];
      const h = findGameHint(decks);
      expect(h.kind).toBe("deal");
    });

    it("suggests splitting onto an empty column when that turns a card up", () => {
      const decks = empty15();
      decks[0] = [
        card("K", true),
        card("3"),
      ];
      decks[1] = [];
      decks[10] = [card("A", true)];
      const h = findGameHint(decks);
      expect(h.kind).toBe("move");
      expect(h.from).toBe(0);
      expect(h.to).toBe(1);
      expect(h.start).toBe(1);
      expect(h.text).toMatch(/column 1.*column 2/i);
    });

    it("returns stuck when no move and cannot deal", () => {
      const decks = empty15();
      for (let i = 0; i < 10; i++) {
        decks[i] = [card("6")];
      }
      const h = findGameHint(decks);
      expect(h.kind).toBe("stuck");
    });

    it("prefers a move that turns a hidden card up", () => {
      const decks = empty15();
      decks[0] = [
        card("K", true),
        card("5"),
      ];
      decks[1] = [card("6")];
      decks[2] = [card("8")];
      decks[3] = [card("7")];
      const h = findGameHint(decks);
      expect(h.kind).toBe("move");
      expect(h.from).toBe(0);
      expect(h.to).toBe(1);
      expect(h.start).toBe(1);
      expect(h.text).toMatch(/Turns a hidden card up/i);
    });

    it("cycles to the next-best move when skip is set", () => {
      const decks = empty15();
      decks[0] = [
        card("K", true),
        card("5"),
      ];
      decks[1] = [card("6")];
      decks[2] = [card("8")];
      decks[3] = [card("7")];
      for (let i = 4; i < 10; i++) {
        decks[i] = [card("K")];
      }
      const first = findGameHint(decks, 0);
      const second = findGameHint(decks, 1);
      expect(first.from).toBe(0);
      expect(second.from).not.toBe(first.from);
      expect(second.kind).toBe("move");
      expect(listGameHints(decks).length).toBeGreaterThan(1);
    });

    it("suggests dealing when the empty columns can never all be filled", () => {
      const decks = empty15();
      for (let i = 0; i < 10; i++) {
        decks[i] = [card("6")];
      }
      decks[2] = []; // 9 lone cards: no move fills column 2 without emptying another
      decks[10] = [card("A", true)];
      expect(findGameHint(decks).kind).toBe("deal");
    });
  });

  describe("hints that would go in circles", () => {
    it("skips moving part of a run onto an equal one, but a tap still allows it", () => {
      const decks = board([col("Q", "J"), col("Q")]);
      expect(listGameHints(decks).map((h) => h.kind)).toEqual(["deal"]);
      expect(bestTarget(decks, 0, 1)).toBe(1);
    });

    it("reports stuck when only sideways moves are left and the stock is empty", () => {
      const decks = board([col("Q", "J"), col("Q")], []);
      expect(listGameHints(decks).map((h) => h.kind)).toEqual(["stuck"]);
    });

    it("doesn't talk about dealing when the stock is empty", () => {
      const decks = board([col("Q", "J"), [], col("5", "4")], []);
      expect(listGameHints(decks).every((h) => h.kind !== "empty" && h.kind !== "deal")).toBe(true);
    });

    it("still suggests moving part of a run onto a longer one", () => {
      const decks = board([col("Q", "J"), col("K", "Q")]);
      expect(listGameHints(decks)[0]).toMatchObject({ kind: "move", from: 0, start: 1, to: 1 });
    });

    it("asks to fill an empty column, then to deal instead of emptying it again", () => {
      const decks = board([col("Q", "J"), []]);
      expect(listGameHints(decks)[0].kind).toBe("empty");
      const filled = moveStack(decks, 0, 1, 1)!.decks;
      expect(listGameHints(filled)[0]).toMatchObject({ kind: "move", from: 1, to: 0 });
      expect(listGameHints(filled, [decks])[0].kind).toBe("deal");
    });

    it("always runs out of moves when hints are followed from a real deal", () => {
      for (let game = 0; game < 60; game++) {
        let decks = initiateGame(([1, 2, 4] as const)[game % 3]);
        const past: Card[][][] = [];
        for (;;) {
          const hint = listGameHints(decks, past)[0];
          const next =
            hint.kind === "move"
              ? moveStack(decks, hint.from!, hint.start!, hint.to!)
              : hint.kind === "deal"
                ? dealStockRow(decks, decks.slice(10).findLastIndex((d) => d.length > 0))
                : null;
          if (!next) break;
          past.push(decks);
          decks = next.decks;
          expect(past.length).toBeLessThan(500);
        }
      }
    });
  });

  describe("more than one suit", () => {
    it("deals eight runs' worth of each rank over the chosen suits", () => {
      for (const suits of [1, 2, 4] as const) {
        const cards = initiateGame(suits).flat();
        expect(new Set(cards.map((c) => c.suit)).size).toBe(suits);
        expect(cards.filter((c) => c.suit === "S")).toHaveLength(104 / suits);
        expect(cards.filter((c) => c.suit === "S" && c.rank === "K")).toHaveLength(8 / suits);
      }
    });

    it("lets a card go on another suit, but moves only one suit together", () => {
      const decks = board([col("QS", "JH"), col("KH"), col("10S")]);
      expect(moveStack(decks, 2, 0, 0)).not.toBeNull();
      expect(isValidDescendingRun(decks[0], 0)).toBe(false);
      expect(moveStack(decks, 0, 0, 1)).toBeNull();
    });

    it("clears a run only when it is all one suit", () => {
      const ranks = ["K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"] as const;
      const hearts = ranks.map((r) => `${r}H`);
      const mixed = moveStack(board([col(...hearts), col("AS")]), 1, 0, 0)!;
      expect(mixed.runs).toHaveLength(0);
      const pure = moveStack(board([col(...hearts), col("AH")]), 1, 0, 0)!;
      expect(pure.runs).toHaveLength(1);
    });

    it("prefers the matching suit, for hints and for taps", () => {
      const decks = board([col("8H"), col("9S"), col("9H")]);
      expect(bestTarget(decks, 0, 0)).toBe(2);
      expect(listGameHints(decks)[0]).toMatchObject({ from: 0, to: 2 });
      expect(legalTargets(decks, 0, 0)).toEqual([2, 1]);
    });

    it("hints at gathering a suit, not at swapping one wrong suit for another", () => {
      expect(listGameHints(board([col("9S", "8H"), col("9H")]))[0]).toMatchObject({ kind: "move", to: 1 });
      expect(listGameHints(board([col("9S", "8H"), col("9C")]))[0].kind).toBe("deal");
      // With nothing left to deal, shifting it is better than giving up.
      expect(listGameHints(board([col("9S", "8H"), col("9C")], []))[0].kind).toBe("move");
    });
  });

  describe("scoreOf", () => {
    it("takes a point per move and gives 100 per run", () => {
      expect(scoreOf({ moveCount: 0, foundation: [] })).toBe(500);
      expect(scoreOf({ moveCount: 30, foundation: [col("K"), col("K")] })).toBe(670);
    });
  });

  describe("dealStockRow", () => {
    const empty15 = (): Card[][] => Array.from({ length: 15 }, () => []);

    it("refuses to deal when a tableau column is empty", () => {
      const decks = empty15();
      for (let i = 0; i < 10; i++) {
        decks[i] = [card("6")];
      }
      decks[3] = [];
      decks[0].unshift(card("9", true)); // 10 tableau cards: every column could be filled
      decks[10] = Array.from({ length: 10 }, () => card("A", true));
      expect(tableauHasEmptyColumn(decks)).toBe(true);
      expect(dealStockRow(decks, 0)).toBeNull();
    });

    it("allows a deal when too few tableau cards remain to fill every column", () => {
      const decks = empty15();
      decks[0] = [card("6")];
      decks[10] = Array.from({ length: 10 }, () => card("A", true));
      expect(dealStockRow(decks, 0)).not.toBeNull();
    });

    it("deals one face-up card onto each column", () => {
      const decks = empty15();
      for (let i = 0; i < 10; i++) {
        decks[i] = [card("K")];
      }
      decks[10] = (["A", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const).map((rank) => card(rank, true));
      const result = dealStockRow(decks, 0);
      expect(result).not.toBeNull();
      expect(result!.decks[10]).toHaveLength(0);
      for (let i = 0; i < 10; i++) {
        expect(result!.decks[i]).toHaveLength(2);
        expect(result!.decks[i][1].isDown).toBe(false);
      }
      expect(result!.decks[0][1].rank).toBe("A");
    });
  });

  describe("moveStack", () => {
    const empty15 = (): Card[][] => Array.from({ length: 15 }, () => []);
    const up = (rank: CardRank): Card => card(rank);

    it("moves a run, flips the exposed card and clears a finished K→A set", () => {
      const decks = empty15();
      decks[0] = [card("5", true), up("7"), up("6")];
      decks[1] = [up("8")];
      const moved = moveStack(decks, 0, 1, 1)!;
      expect(moved.decks[1].map((c) => c.rank)).toEqual(["8", "7", "6"]);
      expect(moved.decks[0]).toMatchObject([{ rank: "5", isDown: false }]);
      expect(decks[0]).toHaveLength(3); // input untouched

      expect(moveStack(decks, 0, 2, 1)).toBeNull(); // 6 onto 8
      expect(moveStack(decks, 0, 0, 1)).toBeNull(); // face-down start

      const ranks = ["K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"] as const;
      decks[2] = [card("9", true), ...ranks.map(up)];
      decks[3] = [up("A")];
      const done = moveStack(decks, 3, 0, 2)!;
      expect(done.runs).toHaveLength(1);
      expect(done.decks[2]).toMatchObject([{ rank: "9", isDown: false }]);
    });
  });
});
