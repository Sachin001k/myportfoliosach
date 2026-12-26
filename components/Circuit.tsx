"use client";
import { useRef } from "react";
import { clamp, reducedMotion, rng, trunkX } from "@/lib/math";
import { fit, useLoop } from "@/lib/useCanvas";

type Trace = { p: [number, number][]; len: number; s: number; w: number; up: Trace | null; at: number; tip: boolean };
const DIR = [[-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071], [1, 0]];

function route(w: number, h: number) {
  const r = rng(41);
  const all: Trace[] = [];
  const unit = Math.min(w, h * 1.5) / 11;
  const add = (x: number, y: number, dir: number, size: number, wd: number, s: number, up: Trace | null, at: number, depth: number) => {
    const p: [number, number][] = [[x, y]];
    const legs = 2 + Math.floor(r() * 2);
    const me: Trace = { p, len: 0, s, w: wd, up, at, tip: true };
    all.push(me);
    let d = dir;
    for (let i = 0; i < legs; i++) {
      const l = size * (0.55 + r() * 0.75);
      x += DIR[d][0] * l;
      y += DIR[d][1] * l;
      me.len += l;
      p.push([x, y]);
      const turn = (n: number) => clamp(d + n, 0, 4);
      if (depth < 5 && r() < (depth < 3 ? 0.95 : 0.55)) {
        me.tip = i < legs - 1 || me.tip;
        add(x, y, turn(r() < 0.5 ? -1 : 1), size * 0.8, Math.max(1.2, wd * 0.72), s + me.len, me, me.len, depth + 1);
      }
      d = turn(r() < 0.5 ? 1 : -1);
    }
  };
  const bx = trunkX(w);
  for (let i = -3; i <= 3; i++) add(bx + i * 13, h + 10, 2, unit * (1.7 - Math.abs(i) * 0.28), 3.2, 0, null, 0, 0);
  return all;
}

/** The home tree again, laid out as a circuit board. Growth follows scroll; signals never stop. */
export default function Circuit({ progress }: { progress: React.RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLoop(ref, () => {
    let v = fit(ref.current!);
    let traces = route(v.w, v.h);
    let max = Math.max(...traces.map((q) => q.s + q.len));
    let grown = 0;
    let time = 0;
    const still = reducedMotion();
    const chains = () =>
      Array.from({ length: 26 }, (_, i) => {
        const chain: Trace[] = [];
        for (let q: Trace | null = traces[(i * 37 + 11) % traces.length]; q; q = q.up) chain.unshift(q);
        return { chain, speed: 190 + ((i * 53) % 160), off: i * 0.37 };
      });
    let signals = chains();
    const point = (chain: Trace[], d: number): [number, number] | null => {
      for (let i = 0; i < chain.length; i++) {
        const q = chain[i];
        const end = i < chain.length - 1 ? chain[i + 1].at : q.len;
        if (d > end) {
          d -= end;
          continue;
        }
        for (let j = 1; j < q.p.length; j++) {
          const [ax, ay] = q.p[j - 1];
          const [bx, by] = q.p[j];
          const l = Math.hypot(bx - ax, by - ay);
          if (d <= l) return [ax + ((bx - ax) * d) / l, ay + ((by - ay) * d) / l];
          d -= l;
        }
      }
      return null;
    };
    return {
      resize() {
        v = fit(ref.current!);
        traces = route(v.w, v.h);
        max = Math.max(...traces.map((q) => q.s + q.len));
        signals = chains();
      },
      frame(dt) {
        time += still ? 0 : dt;
        const goal = still ? 1 : clamp(0.3 + progress.current * 0.9);
        grown += (goal - grown) * (still ? 1 : Math.min(1, dt * 1.8));
        const reach = grown * max;
        const { c, w, h } = v;
        c.clearRect(0, 0, w, h);
        c.lineJoin = "round";
        c.lineCap = "round";
        c.strokeStyle = "#4f78dd";
        for (const q of traces) {
          let left = reach - q.s;
          if (left <= 0) continue;
          c.lineWidth = q.w;
          c.beginPath();
          c.moveTo(...q.p[0]);
          for (let j = 1; j < q.p.length && left > 0; j++) {
            const [ax, ay] = q.p[j - 1];
            const [bx, by] = q.p[j];
            const l = Math.hypot(bx - ax, by - ay);
            const k = Math.min(1, left / l);
            c.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k);
            left -= l;
          }
          c.stroke();
        }
        for (const q of traces) {
          const k = clamp((reach - q.s - q.len) / 60);
          if (!k) continue;
          const [x, y] = q.p[q.p.length - 1];
          c.fillStyle = "#1b3fa6";
          c.strokeStyle = "#ffc3d6";
          c.lineWidth = 2;
          c.beginPath();
          c.arc(x, y, (q.w + 2.4) * k, 0, 7);
          c.fill();
          c.stroke();
        }
        if (still) return;
        c.lineWidth = 3;
        for (const s of signals) {
          const total = s.chain.reduce((n, q, i) => n + (i < s.chain.length - 1 ? s.chain[i + 1].at : q.len), 0);
          const d = ((time * s.speed + s.off * 900) % (total + 260));
          if (d > Math.min(total, reach)) continue;
          for (let j = 0; j < 9; j++) {
            const at = d - j * 5;
            const pt = at > 0 ? point(s.chain, at) : null;
            if (!pt) continue;
            c.globalAlpha = 1 - j / 9;
            c.fillStyle = "#ffdbe6";
            c.beginPath();
            c.arc(pt[0], pt[1], 3.1 - j * 0.24, 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
        }
      },
    };
  });
  return <canvas ref={ref} className="circuit" aria-hidden="true" />;
}
