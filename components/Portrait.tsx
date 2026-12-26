"use client";
import { useRef, useState } from "react";
import { clamp, lerp, reducedMotion } from "@/lib/math";
import { petalPath, PINKS } from "@/lib/petals";
import { fit, useLoop } from "@/lib/useCanvas";

type Bit = { u: number; v: number; sx: number; sy: number; d: number; a: number; s: number; color: string; pink: string };
const COLS = 88;

/** The portrait is painted by petals: each one takes its colour from one spot of the photo. */
export default function Portrait() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);

  useLoop(root, () => {
    if (reducedMotion()) {
      setReady(true);
      return;
    }
    let bits: Bit[] = [];
    let t = 0;
    let shown = false;
    let view = fit(canvas.current!);
    const sample = () => {
      const im = img.current!;
      const rows = Math.round((COLS * im.naturalHeight) / im.naturalWidth);
      const o = document.createElement("canvas");
      o.width = COLS;
      o.height = rows;
      const c = o.getContext("2d", { willReadFrequently: true })!;
      c.drawImage(im, 0, 0, COLS, rows);
      const px = c.getImageData(0, 0, COLS, rows).data;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < COLS; x++) {
          const i = (y * COLS + x) * 4;
          if (px[i + 3] < 130) continue;
          const a = Math.random() * 7;
          const far = 0.7 + Math.random() * 0.9;
          bits.push({
            u: x / COLS, v: y / rows, sx: 0.5 + Math.cos(a) * far, sy: 0.4 + Math.sin(a) * far,
            d: (1 - y / rows) * 0.9 + Math.random() * 0.9, a: Math.random() * 7, s: 0.8 + Math.random() * 0.6,
            color: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`, pink: PINKS[Math.floor(Math.random() * PINKS.length)],
          });
        }
    };
    return {
      resize: () => (view = fit(canvas.current!)),
      frame(dt) {
        const im = img.current!;
        if (!im.complete || !im.naturalWidth) return;
        if (!bits.length) sample();
        // wait until the figure is properly in view
        const box = root.current!.getBoundingClientRect();
        if (t === 0 && box.top > innerHeight * 0.65) return;
        t += dt;
        const { c, w, h } = view;
        c.clearRect(0, 0, w, h);
        if (t > 3.9 && !shown) {
          shown = true;
          setReady(true);
        }
        const out = clamp((t - 4) / 1.1);
        if (out >= 1) return;
        // canvas has a margin around the photo so petals can arrive from outside it
        const pw = im.clientWidth;
        const ph = im.clientHeight;
        const ox = (w - pw) / 2;
        const oy = h - ph * 1.25;
        const r = (pw / COLS) * 1.25;
        for (const b of bits) {
          const k = clamp((t - b.d) / 1.9);
          if (k <= 0) continue;
          c.globalAlpha = (1 - out) * Math.min(1, k * 5);
          const e = 1 - Math.pow(1 - k, 3);
          const swirl = Math.sin(e * Math.PI) * 0.16;
          const x = ox + (lerp(b.sx, b.u, e) + Math.sin(b.a) * swirl) * pw;
          const y = oy + (lerp(b.sy, b.v, e) + Math.cos(b.a) * swirl) * ph;
          const m = view.c.getTransform();
          c.translate(x, y);
          c.rotate(b.a + (1 - e) * 5);
          c.fillStyle = k < 0.72 ? b.pink : b.color;
          petalPath(c, r * b.s * lerp(1.5, 1.15, e));
          c.fill();
          c.setTransform(m);
        }
        c.globalAlpha = 1;
      },
    };
  });

  return (
    <div className="portrait" ref={root} data-ready={ready}>
      <div className="disc" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src="/portrait.webp" width={660} height={730} alt="Sachin Kumar, smiling, in a maroon t-shirt" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
