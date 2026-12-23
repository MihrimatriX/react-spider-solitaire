import { useEffect, useRef } from "react";
import { faceUrl } from "../cards/art";
import { usePrefs } from "../prefs";
import styles from "../styles/WinCascade.module.css";
import type { Card } from "../types/game";

const GRAVITY = 2600;
const LAUNCH_EVERY = 0.13;

type Flyer = { image: HTMLImageElement; x: number; y: number; vx: number; vy: number };

/** The classic finish: cards leap off the foundation and bounce away, leaving trails. */
export default function WinCascade({ foundation }: { foundation: Card[][] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { fourColour } = usePrefs();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const piles = [...document.querySelectorAll("[data-foundation-pile]")].map((el) => el.getBoundingClientRect());
    if (!canvas || !ctx || !piles.length) return;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    const { width: w, height: h } = piles[0];

    // Kings first, one from each pile in turn, down to the sixes.
    const queue = Array.from({ length: 8 }, (_, rank) =>
      foundation.map((run, pile) => {
        const image = new Image();
        image.src = faceUrl(run[rank].suit, run[rank].rank, fourColour);
        return { image, x: piles[pile].left, y: piles[pile].top };
      }),
    ).flat();

    const flying: Flyer[] = [];
    let frame = 0;
    let last = performance.now();
    let sinceLaunch = LAUNCH_EVERY;
    const tick = (now: number): void => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      sinceLaunch += dt;
      if (sinceLaunch >= LAUNCH_EVERY && queue.length) {
        sinceLaunch = 0;
        const direction = Math.random() < 0.8 ? -1 : 1;
        flying.push({
          ...queue.shift()!,
          vx: direction * (120 + Math.random() * 420),
          vy: -(500 + Math.random() * 900),
        });
      }
      for (let i = flying.length - 1; i >= 0; i--) {
        const card = flying[i];
        card.vy += GRAVITY * dt;
        card.x += card.vx * dt;
        card.y += card.vy * dt;
        if (card.y + h > height) {
          card.y = height - h;
          card.vy *= -0.78;
        }
        if (card.image.complete) ctx.drawImage(card.image, card.x, card.y, w, h);
        if (card.x + w < 0 || card.x > width) flying.splice(i, 1);
      }
      if (queue.length || flying.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [foundation, fourColour]);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
