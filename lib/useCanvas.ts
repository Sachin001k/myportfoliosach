"use client";
import { useEffect, type RefObject } from "react";

/** Runs a frame loop only while the element is on screen and the tab is visible. */
export function useLoop(ref: RefObject<HTMLElement | null>, setup: () => { frame: (dt: number) => void; resize?: () => void; stop?: () => void } | undefined) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const scene = setup();
    if (!scene) return;
    let id = 0;
    let last = 0;
    const tick = (now: number) => {
      scene.frame(Math.min((now - last) / 1000, 0.05));
      last = now;
      id = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      if (!e.isIntersecting) return;
      last = performance.now();
      id = requestAnimationFrame(tick);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => scene.resize?.());
    ro.observe(el);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      scene.stop?.();
    };
    // the scene owns its state for the life of the component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Sizes a canvas to its box and returns its context in CSS pixels. */
export function fit(el: HTMLCanvasElement) {
  const d = Math.min(devicePixelRatio || 1, 1.75);
  const w = el.clientWidth;
  const h = el.clientHeight;
  el.width = w * d;
  el.height = h * d;
  const c = el.getContext("2d")!;
  c.setTransform(d, 0, 0, d, 0, 0);
  return { c, w, h };
}
