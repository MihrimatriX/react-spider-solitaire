import React, { useEffect, useRef } from "react";
import { getRank, isValidDescendingRun } from "../utils/game";
import { sfx } from "../utils/sound";
import type { Card as CardType } from "../types/game";
import styles from "../styles/Card.module.css";

interface CardProps {
  data: CardType;
  index: number;
  /** The whole column this card sits in. */
  column: CardType[];
  deckIndex: number;
  /** CSS `top` value; defaults to a plain fan. */
  top?: string;
  hint?: "source" | "target";
  /** Try to move the run starting at `start` onto column `to`; returns false if illegal. */
  onMove?: (from: number, start: number, to: number) => boolean;
  /** Tap/click on a movable card: move it to the best spot. */
  onAutoMove?: (from: number, start: number) => void;
}

type DragSession = {
  pointerId: number;
  startX: number;
  startY: number;
  cards: HTMLElement[];
  hover: HTMLElement | null;
};

const SNAP_MS = 180;
const TAP_PX = 6;
let pendingSnap: (() => void) | undefined;

/** Finish any running snap-back now, so a new drag never starts on (or orphans) stale styles. */
const flushSnap = (): void => {
  const finish = pendingSnap;
  pendingSnap = undefined;
  finish?.();
};

const findColumnAtPoint = (clientX: number, clientY: number): number => {
  const board = document.querySelector("[data-testid=card-board]");
  if (board) {
    const br = board.getBoundingClientRect();
    if (clientY < br.top - 16) return -1;
  }
  const holders = document.querySelectorAll<HTMLElement>(
    "[data-testid=card-holder]",
  );
  let best = -1;
  let bestDx = Infinity;
  holders.forEach((h) => {
    const r = h.getBoundingClientRect();
    if (clientY < r.top - 16) return;
    const pad = 14;
    if (clientX < r.left - pad || clientX > r.right + pad) return;
    const dx = Math.abs(clientX - (r.left + r.right) / 2);
    if (dx < bestDx) {
      bestDx = dx;
      best = Number(h.dataset.deckIndex);
    }
  });
  return best;
};

const holderForColumn = (deckIndex: number): HTMLElement | null =>
  document.querySelector(`[data-testid=card-holder][data-deck-index="${deckIndex}"]`);

const setDropHover = (
  session: DragSession,
  el: HTMLElement | null,
): void => {
  if (session.hover === el) return;
  session.hover?.removeAttribute("data-drop-hover");
  if (el) el.setAttribute("data-drop-hover", "true");
  session.hover = el;
};

const clearDragStyles = (cards: HTMLElement[], animate: boolean): void => {
  flushSnap();
  cards.forEach((c) => {
    c.style.transition = animate
      ? `translate ${SNAP_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`
      : "none";
    c.style.translate = "0px 0px";
  });
  const finish = () => {
    cards.forEach((c) => {
      c.classList.remove(styles.dragging);
      c.style.translate = "";
      c.style.transition = "";
      c.style.zIndex = c.getAttribute("data-index") || "";
      c.style.visibility = "";
      c.style.pointerEvents = "";
    });
  };
  if (!animate) {
    finish();
    return;
  }
  pendingSnap = finish;
  window.setTimeout(() => {
    if (pendingSnap === finish) flushSnap();
  }, SNAP_MS + 20);
};

const Card: React.FC<CardProps> = ({
  data,
  index,
  column,
  deckIndex,
  top,
  hint,
  onMove,
  onAutoMove,
}) => {
  const dragRef = useRef<DragSession | null>(null);
  const elRef = useRef<HTMLDivElement>(null);
  const wasDown = useRef(data?.isDown);

  // Turn-over animation when a face-down card is exposed. A passive effect, so it starts
  // after CardBoard has measured positions for its slide (FLIP) animation.
  useEffect(() => {
    if (wasDown.current && data && !data.isDown) {
      elRef.current?.animate?.(
        [{ transform: "perspective(600px) rotateY(-90deg)" }, { transform: "none" }],
        { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      );
    }
    wasDown.current = data?.isDown;
  }, [data?.isDown]);

  if (!data || !data.rank) return null;

  const canDrag = !data.isDown && isValidDescendingRun(column, index);

  const pointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!canDrag || event.button !== 0) return;
    event.preventDefault();
    flushSnap();
    const cards: HTMLElement[] = [];
    for (let i = index; i < column.length; i++) {
      const el = document.querySelector<HTMLElement>(
        `[data-deck-index="${deckIndex}"][data-index="${i}"]`,
      );
      if (!el) break;
      cards.push(el);
    }
    if (!cards.length) return;
    sfx.pick();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* untrusted events / jsdom */
    }
    cards.forEach((c, i) => {
      c.classList.add(styles.dragging);
      c.style.transition = "none";
      c.style.zIndex = String(1000 + i);
    });
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      cards,
      hover: null,
    };
  };

  const pointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    const session = dragRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;
    session.cards.forEach((c) => {
      c.style.translate = `${dx}px ${dy}px`;
    });
    const col = findColumnAtPoint(event.clientX, event.clientY);
    setDropHover(session, col >= 0 && col !== deckIndex ? holderForColumn(col) : null);
  };

  const endDrag = (
    event: React.PointerEvent<HTMLDivElement>,
    cancelled: boolean,
  ): void => {
    const session = dragRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    dragRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    setDropHover(session, null);

    const moved = Math.hypot(
      event.clientX - session.startX,
      event.clientY - session.startY,
    );
    if (!cancelled && moved < TAP_PX) {
      clearDragStyles(session.cards, false);
      onAutoMove?.(deckIndex, index);
      return;
    }

    const to = cancelled ? -1 : findColumnAtPoint(event.clientX, event.clientY);
    const tried = to >= 0 && to !== deckIndex;
    const ok = tried && !!onMove?.(deckIndex, index, to);
    if (tried && !ok) sfx.invalid();
    clearDragStyles(session.cards, !ok);
  };

  return (
    <div
      ref={elRef}
      draggable={false}
      data-card-id={data.id}
      data-can-drag={canDrag ? "true" : "false"}
      data-rank={getRank(data.rank).toString()}
      data-original-rank={data.rank}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      data-deck-index={deckIndex.toString()}
      data-isdown={data.isDown.toString()}
      data-index={index.toString()}
      data-hint={hint}
      role="img"
      aria-label={data.isDown ? "Face-down card" : data.rank}
      className={styles.card}
      style={{
        top: top ?? `calc(var(--card-h) * ${index * 0.2})`,
        zIndex: hint ? 80 + index : index,
      }}
    />
  );
};

export default Card;
