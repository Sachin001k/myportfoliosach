"use client";
import { useRef } from "react";
import { clamp, reducedMotion, rng, trunkX } from "@/lib/math";
import { fit, useLoop } from "@/lib/useCanvas";

/** Roots of the home tree, reaching down as you scroll. */
export default function Roots() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLoop(ref, () => {
    let v = fit(ref.current!);
    const r = rng(12);
    const lines: { p: [number, number][]; w: number; s: number; l: number }[] = [];
    const add = (x: number, y: number, a: number, len: number, w: number, s: number, d: number) => {
      const p: [number, number][] = [[x, y]];
      const n = 16;
      for (let i = 1; i <= n; i++) {
        a += (r() - 0.5) * 0.42 + (Math.PI / 2 - a) * 0.03;
        x += (Math.cos(a) * len) / n;
        y += (Math.sin(a) * len) / n;
        p.push([x, y]);
        if (d < 3 && i > 3 && r() < 0.24) add(x, y, a + (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.5), len * 0.55, w * (1 - i / n) * 0.7 + 0.4, s + (len * i) / n, d + 1);
      }
      lines.push({ p, w, s, l: len });
    };
    [0.15, 0.6, 1.1, 1.6, 2.1, 2.6, 3].forEach((a, i) => add(0, -10, a, 520 + r() * 380, 7 - Math.abs(3 - i) * 0.8, 0, 0));
    const still = reducedMotion();
    let drawn = -1;
    return {
      resize() {
        v = fit(ref.current!);
        drawn = -1;
      },
      frame() {
        const top = ref.current!.getBoundingClientRect().top;
        const reach = still ? 2000 : clamp((innerHeight - top) / innerHeight, 0, 2) * 900;
        if (Math.abs(reach - drawn) < 1) return;
        drawn = reach;
        const { c, w, h } = v;
        c.clearRect(0, 0, w, h);
        c.save();
        c.translate(trunkX(w), 0);
        if (w < 800) c.scale(0.7, 0.7);
        c.lineCap = "round";
        c.strokeStyle = "#4b3560";
        for (const q of lines) {
          const n = clamp((reach - q.s) / q.l) * 16;
          for (let i = 0; i < Math.floor(n); i++) {
            c.lineWidth = q.w * (1 - i / 17) + 0.4;
            c.beginPath();
            c.moveTo(...q.p[i]);
            c.lineTo(...q.p[i + 1]);
            c.stroke();
          }
        }
        c.restore();
      },
    };
  });
  return <canvas ref={ref} className="roots" aria-hidden="true" />;
}
