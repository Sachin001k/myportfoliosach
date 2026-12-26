import { rng } from "./math";

export const PINKS = ["#fde3ec", "#f9c6d8", "#f4a9c4", "#ffd9e4", "#ee93b4"];

/** One notched sakura petal, pointing up from the origin. */
export function petalPath(c: CanvasRenderingContext2D, r: number) {
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-r * 0.62, -r * 0.3, -r * 0.55, -r * 0.95, -r * 0.14, -r);
  c.lineTo(0, -r * 0.84);
  c.lineTo(r * 0.14, -r);
  c.bezierCurveTo(r * 0.55, -r * 0.95, r * 0.62, -r * 0.3, 0, 0);
}

export function drawFlower(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, light: string, dark: string, squash = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, squash);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, dark);
  g.addColorStop(0.45, light);
  g.addColorStop(1, light);
  c.fillStyle = g;
  for (let i = 0; i < 5; i++) {
    c.rotate((Math.PI * 2) / 5);
    petalPath(c, r);
    c.fill();
  }
  c.strokeStyle = "#c2476f";
  c.fillStyle = "#ffe9a8";
  c.lineWidth = Math.max(0.4, r * 0.035);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const l = r * (0.26 + (i % 3) * 0.06);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    c.stroke();
    c.beginPath();
    c.arc(Math.cos(a) * l, Math.sin(a) * l, r * 0.05, 0, 7);
    c.fill();
  }
  c.restore();
}

function sprite(size: number, paint: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = el.height = size;
  const c = el.getContext("2d")!;
  c.translate(size / 2, size / 2);
  paint(c);
  return el;
}

/** Clusters of blossom, painted once and stamped many times. Tone 0 is shadow, 2 is sunlit. */
export function clusterSprites() {
  const r = rng(77);
  const tones = [
    [["#d97fa3", "#a9456f"], ["#cc6f97", "#97385f"], ["#e290b0", "#b14f78"]],
    [["#f5b0c8", "#d3628d"], ["#f0a0bd", "#c9557f"], ["#f9c4d6", "#dc7299"]],
    [["#ffe6ee", "#ec8fb0"], ["#fdd3e0", "#e27fa3"], ["#fff3f6", "#f0a0bd"]],
  ];
  return tones.map((tone) =>
    Array.from({ length: 5 }, () =>
      sprite(150, (c) => {
        for (let i = 0; i < 17; i++) {
          const a = r() * 7;
          const d = Math.sqrt(r()) * 50;
          const [l, k] = tone[Math.floor(r() * 3)];
          drawFlower(c, Math.cos(a) * d, Math.sin(a) * d * 0.82, 13 + r() * 9, r() * 7, l, k, 0.65 + r() * 0.35);
        }
      }),
    ),
  );
}

/** Sprays of fresh green leaves. The first two are shaded, the rest catch the light. */
export function leafSprites() {
  const r = rng(31);
  const greens = [["#4d8748", "#5f9a52"], ["#5a9450", "#6da65a"], ["#86bb5c", "#a5d274"], ["#94c768", "#b6dd86"]];
  return greens.map((g) =>
    sprite(120, (c) => {
      for (let i = 0; i < 7; i++) {
        c.save();
        c.rotate((i / 7) * Math.PI * 2 + r() * 0.6);
        c.translate(0, -r() * 12);
        const l = 34 + r() * 13;
        for (const s of [-1, 1]) {
          c.fillStyle = g[s < 0 ? 0 : 1];
          c.beginPath();
          c.moveTo(0, 0);
          c.bezierCurveTo(s * 15, -l * 0.28, s * 11, -l * 0.75, 0, -l);
          c.fill();
        }
        c.restore();
      }
    }),
  );
}

type Petal = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; f: number; vf: number; c: string; life: number; rest: number };

/** Falling petals with a shared wind. Moving the pointer stirs the air. */
export class Petals {
  list: Petal[] = [];
  wind = 0;
  private sum = 0;
  constructor(private max: number) {}
  gust(dx: number) {
    this.wind = Math.max(-160, Math.min(160, this.wind + dx * 0.7));
  }
  spawn(x: number, y: number, scale = 1) {
    if (this.list.length >= this.max) return;
    this.list.push({
      x, y, vx: -10 - Math.random() * 24, vy: 26 + Math.random() * 34, r: (5 + Math.random() * 6) * scale,
      a: Math.random() * 7, va: (Math.random() - 0.5) * 2, f: Math.random() * 7, vf: 1 + Math.random() * 2.4,
      c: PINKS[Math.floor(Math.random() * PINKS.length)], life: 0, rest: 0,
    });
  }
  step(c: CanvasRenderingContext2D, dt: number, rate: number, source: () => [number, number], floor: (x: number) => number, scale = 1) {
    this.sum += dt * rate;
    while (this.sum > 1) {
      this.sum--;
      this.spawn(...source(), scale);
    }
    this.wind *= Math.pow(0.35, dt);
    this.list = this.list.filter((p) => p.rest < 6 && p.x > -60);
    for (const p of this.list) {
      p.life += dt;
      const ground = floor(p.x) + p.r * 1.6;
      if (p.y < ground) {
        p.x += (p.vx + this.wind + Math.sin(p.life * 1.7 + p.f) * 26) * dt;
        p.y += (p.vy + Math.cos(p.life * 2.1 + p.f) * 14) * dt;
        p.a += p.va * dt;
        p.f += p.vf * dt;
      } else p.rest += dt;
      c.save();
      c.globalAlpha = Math.min(1, p.life * 2) * (p.rest > 4 ? (6 - p.rest) / 2 : 1);
      c.translate(p.x, p.y);
      c.rotate(p.a);
      c.scale(1, p.rest ? 0.4 : 0.3 + 0.7 * Math.abs(Math.cos(p.f)));
      c.fillStyle = p.c;
      petalPath(c, p.r);
      c.fill();
      c.restore();
    }
  }
}
