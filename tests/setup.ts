import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

// The board saves itself; don't let one test resume another's game.
afterEach(() => localStorage.clear());
