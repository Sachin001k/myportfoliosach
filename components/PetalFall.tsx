"use client";
import { useRef } from "react";
import { reducedMotion } from "@/lib/math";
import { Petals } from "@/lib/petals";
import { fit, useLoop } from "@/lib/useCanvas";

export default function PetalFall() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLoop(ref, () => {
    if (reducedMotion()) return;
    let v = fit(ref.current!);
    const petals = new Petals(90);
    let px = 0;
    const move = (e: PointerEvent) => {
      if (px) petals.gust(e.clientX - px);
      px = e.clientX;
    };
    addEventListener("pointermove", move, { passive: true });
    return {
      resize: () => (v = fit(ref.current!)),
      stop: () => removeEventListener("pointermove", move),
      frame(dt) {
        v.c.clearRect(0, 0, v.w, v.h);
        petals.step(v.c, dt, v.w < 800 ? 5 : 9, () => [Math.random() * v.w * 1.2, -20], () => v.h - 14, 1.15);
      },
    };
  });
  return <canvas ref={ref} aria-hidden="true" />;
}
