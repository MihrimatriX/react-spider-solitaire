import { describe, it, expect } from "vitest";
import { loadStats, recordLoss, recordWin } from "../../src/utils/stats";

describe("statistics", () => {
  it("keeps records and streaks per difficulty", () => {
    recordWin(1, 300, 120, 1180);
    recordWin(1, 400, 100, 1200);
    recordLoss(1);
    recordWin(4, 900, 300, 1000);
    expect(loadStats()[1]).toEqual({
      played: 3,
      won: 2,
      streak: 0,
      bestStreak: 2,
      bestTime: 300,
      bestScore: 1200,
    });
    expect(loadStats()[4]).toMatchObject({ played: 1, won: 1, bestTime: 900 });
    expect(loadStats()[2].played).toBe(0);
  });

  it("announces a record only when an earlier one was beaten", () => {
    expect(recordWin(2, 300, 120, 1180)).toMatchObject({ newBestTime: false, newBestScore: false, streak: 1 });
    expect(recordWin(2, 250, 130, 1170)).toMatchObject({ newBestTime: true, newBestScore: false, streak: 2 });
    expect(recordWin(2, 260, 110, 1190)).toMatchObject({ newBestTime: false, newBestScore: true, streak: 3 });
  });

  it("survives unreadable data", () => {
    for (const bad of ["nope", "null", '{"1":{"won":"many","played":-2}}']) {
      localStorage.setItem("spider:stats", bad);
      expect(loadStats()[1]).toMatchObject({ played: 0, won: 0 });
    }
  });
});
