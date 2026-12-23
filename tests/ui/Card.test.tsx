import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import Card from "../../src/ui/Card";
import type { Card as CardType } from "../../src/types/game";
import { card, col } from "../cards";

const renderCard = (column: CardType[], index = 0): HTMLElement => {
  const { container } = render(<Card data={column[index]} index={index} column={column} deckIndex={0} />);
  return container.firstElementChild as HTMLElement;
};

describe("Card", () => {
  it("shows its face and names itself for screen readers", () => {
    const el = renderCard(col("QH"));
    expect(el).toHaveAttribute("data-face", "HQ");
    expect(el).toHaveAccessibleName("Queen of hearts");
    expect(renderCard(col("10D"))).toHaveAccessibleName("10 of diamonds");
  });

  it("gives nothing away while face down", () => {
    const el = renderCard([card("Q", true, "H")]);
    expect(el).toHaveAttribute("data-face", "back");
    expect(el).toHaveAccessibleName("Face-down card");
    expect(el).toHaveAttribute("data-can-drag", "false");
    expect(el).not.toHaveAttribute("tabindex");
  });

  it("can be dragged only as the start of an unbroken single-suit run", () => {
    expect(renderCard(col("K", "Q", "J"))).toHaveAttribute("data-can-drag", "true");
    expect(renderCard(col("K", "7"))).toHaveAttribute("data-can-drag", "false");
    expect(renderCard(col("KS", "QH"))).toHaveAttribute("data-can-drag", "false");
  });

  it("puts one Tab stop in a column, on the bottom card", () => {
    const column = col("K", "Q");
    expect(renderCard(column, 0)).toHaveAttribute("tabindex", "-1");
    expect(renderCard(column, 1)).toHaveAttribute("tabindex", "0");
  });
});
