import { clamp, easeOut, easeOutBack, hex, lerp, mix, rng, smooth, trunkX, type RGB } from "./math";
import { clusterSprites, leafSprites, Petals } from "./petals";

type Branch = { p: [number, number][]; w0: number; w1: number; t0: number; dur: number; d: number; limb: number };
type Bloom = { x: number; y: number; s: number; rot: number; tone: number; k: number; t: number; limb: number };
type Leaf = { x: number; y: number; s: number; rot: number; k: number; front: boolean; t: number };

/* Seconds on the growth clock. */
const LAND = 2.3;
const SPROUT = 3.3;
const GROW = 4.6;
const GROWN = 12.5;
const LEAF = 8.4;
const BLOOM = 10.5;
export const DONE = 17.5;

const SKY: [RGB, RGB][] = [
  [hex("#0a1230"), hex("#234488")],
  [hex("#182556"), hex("#5468ae")],
  [hex("#3a3d78"), hex("#c493bd")],
  [hex("#565089"), hex("#ffcbb8")],
];
export const SOIL = "#0c1330";

/** Tree in unit space: trunk base at 0,0 and roughly one unit tall. */
function buildTree(seed: number) {
  const r = rng(seed);
  const branches: Branch[] = [];
  const MAX = 7;
  let limbs = 0;
  const add = (x: number, y: number, a: number, len: number, w: number, d: number, t0: number, limb: number) => {
    if (d === 3) limb = ++limbs;
    const n = d < 3 ? 12 : 6;
    const p: [number, number][] = [[x, y]];
    const angles = [a];
    const curl = (r() - 0.5) * (d === 0 ? 0.5 : 0.7);
    for (let i = 1; i <= n; i++) {
      a += curl / n + (r() - 0.5) * (d < 3 ? 0.17 : 0.24);
      // limbs reach outward, then tips bow down under the blossom
      if (d >= 1 && d <= 3) a += Math.sign(Math.cos(a)) * 0.012;
      if (d >= 5 && y < -0.44) a += Math.sign(Math.cos(a)) * 0.035;
      // keep the skirt of the crown well above the ground
      if (d >= 1 && y > -0.36) a += (-Math.PI / 2 - a) * 0.1;
      x += Math.cos(a) * (len / n);
      y += Math.sin(a) * (len / n);
      p.push([x, y]);
      angles.push(a);
    }
    const dur = 0.5 + len * 3.4;
    const w1 = d === MAX ? 0.0006 : w * 0.64;
    branches.push({ p, w0: w, w1, t0, dur, d, limb });
    if (d >= MAX) return;
    const kid = (i: number, spread: number, k: number, kw: number) =>
      add(p[i][0], p[i][1], angles[i] + spread, len * k, lerp(w, w1, i / n) * kw, d + 1, t0 + (dur * i) / n, limb);
    const s = r() < 0.5 ? 1 : -1;
    if (d === 0) {
      kid(n, -0.62, 0.86, 0.82);
      kid(n, 0.5, 0.8, 0.86);
      kid(n - 3, -1.02, 0.74, 0.5);
      kid(n - 2, 1.05, 0.72, 0.5);
      return;
    }
    kid(n, s * (0.2 + r() * 0.25), 0.74 + r() * 0.13, 0.95);
    kid(n, -s * (0.34 + r() * 0.34), 0.66 + r() * 0.16, 0.8);
    if (r() < (d < 4 ? 0.75 : 0.4)) kid(Math.floor(n * (0.4 + r() * 0.3)), (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.5), 0.62, 0.55);
  };
  add(0, 0, -Math.PI / 2 - 0.1, 0.27, 0.052, 0, 0, 0);

  const end = Math.max(...branches.map((b) => b.t0 + b.dur));
  for (const b of branches) {
    b.t0 /= end;
    b.dur /= end;
  }
  const blooms: Bloom[] = [];
  const leaves: Leaf[] = [];
  for (const b of branches) {
    if (b.d < 4) continue;
    const spots = b.d >= 6 ? [b.p.length - 1, 3] : b.d === 5 ? [3] : r() < 0.5 ? [4] : [];
    for (const i of spots) {
      const [x, y] = b.p[i];
      if (r() < 0.46) {
        const front = r() < 0.13;
        leaves.push({ x: x + (r() - 0.5) * 0.03, y: y + (r() - 0.5) * 0.03, s: 0.02 + r() * 0.015, rot: r() * 7, k: (front ? 2 : 0) + (r() < 0.5 ? 0 : 1), front, t: clamp(b.t0 + b.dur) * 0.5 + r() * 0.5 });
        continue;
      }
      blooms.push({
        x: x + (r() - 0.5) * 0.03, y: y + (r() - 0.5) * 0.03, s: 0.03 + r() * 0.034, rot: r() * 7,
        tone: 0, k: Math.floor(r() * 5), t: clamp(b.t0 + b.dur) * 0.4 + r() * 0.6, limb: b.limb,
      });
    }
  }
  // light comes from the upper left; each limb is shaded as its own clump, which gives the crown depth
  const depth = (b: Bloom) => b.y + b.x * 0.35;
  const range = (list: Bloom[]) => {
    const v = list.map(depth);
    return [Math.min(...v), Math.max(...v)];
  };
  const [lo, hi] = range(blooms);
  for (const group of Map.groupBy(blooms, (b) => b.limb).values()) {
    const [a, z] = range(group);
    for (const b of group) {
      const v = ((depth(b) - a) / (z - a || 1)) * 0.62 + ((depth(b) - lo) / (hi - lo)) * 0.38 + (r() - 0.5) * 0.24;
      b.tone = v > 0.56 ? 0 : v > 0.34 ? 1 : 2;
    }
  }
  // how far the crown reaches from the trunk, so it can be fitted beside the text
  const pad = 0.06;
  const reach = {
    left: Math.max(...blooms.map((b) => -b.x)) + pad,
    right: Math.max(...blooms.map((b) => b.x)) + pad,
    up: Math.max(...blooms.map((b) => -b.y)) + pad,
  };
  return { branches, blooms, leaves, reach };
}

export class Sakura {
  t = -1; // -1 = waiting
  drift = 0; // 0..1 through the wait, while the seed floats down
  private c: CanvasRenderingContext2D;
  /** Edges the crown must stay inside, in canvas pixels. */
  room = { left: 0, top: 0 };
  private W = 0;
  private H = 0;
  private dpr = 1;
  private clock = 0;
  private tree = buildTree(107);
  private sprites = clusterSprites();
  private greens = leafSprites();
  private petals = new Petals(190);
  private cache: HTMLCanvasElement[] | null = null;
  private stars = (() => {
    const r = rng(5);
    return Array.from({ length: 170 }, () => [r(), r() * 0.72, 0.4 + r() * 1.2, r() * 7]);
  })();

  constructor(private el: HTMLCanvasElement) {
    this.c = el.getContext("2d")!;
    this.resize();
  }
  resize() {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    if (!w || (w === this.W && h === this.H)) return;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(devicePixelRatio || 1, 1.75);
    this.el.width = w * this.dpr;
    this.el.height = h * this.dpr;
    this.cache = null;
  }
  gust(dx: number) {
    this.petals.gust(dx);
  }
  plant() {
    this.t = 0;
    this.cache = null;
    this.petals.list = [];
  }
  finish() {
    this.t = DONE;
  }
  private get size() {
    const { left, right, up } = this.tree.reach;
    const x = trunkX(this.W);
    // a little of the right side may run off the edge
    return Math.max(180, Math.min((x - this.room.left) / left, ((this.W - x) * 1.12) / right, (this.H * 0.875 - this.room.top) / up));
  }
  private ground = (x: number) => {
    const u = (x - trunkX(this.W)) / this.W;
    return this.H * (0.875 + u * u * 0.09 + Math.sin(u * 5) * 0.006);
  };

  frame(dt: number) {
    const { c, W, H } = this;
    this.clock += dt;
    if (this.t >= 0) this.t = Math.min(this.t + dt, DONE);
    const t = this.t;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.sky(smooth(2.5, 15.5, t));
    const bx = trunkX(W);
    const by = this.ground(bx) + 3;
    if (t >= GROW - 0.4) this.drawTree(bx, by);
    this.soil(smooth(2.5, 15.5, t));
    if (t < GROW + 1.2) this.seed(bx, by);
    if (t > BLOOM + 2) {
      const S = this.size;
      const blooms = this.tree.blooms;
      this.petals.step(c, dt, smooth(BLOOM + 2, DONE, t) * (W < 800 ? 9 : 20), () => {
        const b = blooms[Math.floor(Math.random() * blooms.length)];
        return [bx + b.x * S, by + b.y * S];
      }, this.ground, W < 800 ? 0.75 : 1);
    }
  }

  private sky(k: number) {
    const { c, W, H } = this;
    const g = c.createLinearGradient(0, 0, 0, H * 0.9);
    [0, 0.42, 0.78, 1].forEach((s, i) => g.addColorStop(s, mix(SKY[i][0], SKY[i][1], k)));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    if (k < 1) {
      c.fillStyle = "#fff";
      for (const [x, y, r, p] of this.stars) {
        c.globalAlpha = (1 - k) * (0.35 + 0.5 * Math.abs(Math.sin(this.clock * 0.7 + p)));
        c.beginPath();
        c.arc(x * W, y * H, r, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    // the moon sets as the sun comes up behind the crown
    const cx = trunkX(W);
    const S = this.size;
    const my = lerp(H * 0.24, H * 0.95, k * k);
    const mr = Math.min(W, H) * 0.06;
    c.globalAlpha = 1 - smooth(0.35, 0.8, k);
    let q = c.createRadialGradient(cx, my, mr * 0.6, cx, my, mr * 6);
    q.addColorStop(0, "rgba(214,222,255,.34)");
    q.addColorStop(1, "rgba(214,222,255,0)");
    c.fillStyle = q;
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#eef1ff";
    c.beginPath();
    c.arc(cx, my, mr, 0, 7);
    c.fill();
    c.globalAlpha = smooth(0.3, 1, k);
    const sy = lerp(H * 0.95, H * 0.86 - S * 0.5, smooth(0.2, 1, k));
    q = c.createRadialGradient(cx, sy, 0, cx, sy, S * 0.95);
    q.addColorStop(0, "rgba(255,238,220,.95)");
    q.addColorStop(0.25, "rgba(255,214,200,.6)");
    q.addColorStop(1, "rgba(255,190,200,0)");
    c.fillStyle = q;
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 1;
    // far hills, softened by haze
    const hills: [number, number, RGB, RGB, number][] = [
      [0.72, 0.075, hex("#2c3169"), hex("#a98dc0"), 1.3],
      [0.785, 0.055, hex("#202859"), hex("#7a74b0"), 2.6],
      [0.84, 0.035, hex("#161e47"), hex("#454f8c"), 4.4],
    ];
    for (const [y, a, n, d, f] of hills) {
      c.fillStyle = mix(n, d, k);
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W + 12; x += 12) {
        const u = x / W;
        c.lineTo(x, H * (y - a * (Math.sin(u * f * 2 + f) * 0.6 + Math.sin(u * f * 5.3 + 1) * 0.28)));
      }
      c.lineTo(W, H);
      c.fill();
    }
  }

  private soil(k: number) {
    const { c, W, H } = this;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, this.ground(x));
    c.lineTo(W, H);
    const g = c.createLinearGradient(0, H * 0.87, 0, H);
    g.addColorStop(0, mix(hex("#141d47"), hex("#2c2b5e"), k));
    g.addColorStop(1, SOIL);
    c.fillStyle = g;
    c.fill();
  }

  private seed(bx: number, by: number) {
    const { c } = this;
    const t = Math.max(0, this.t);
    if (t < LAND + 0.7) {
      const k = clamp(t / LAND);
      const hover = lerp(-30, this.H * 0.46, this.drift) + Math.sin(this.clock * 1.1) * 7 * (1 - k);
      const y = lerp(hover, by - 5, k * k) + smooth(LAND, LAND + 0.7, t) * 14;
      const x = bx + Math.sin(this.clock * 1.5) * 54 * (1 - k);
      const glow = c.createRadialGradient(x, y, 0, x, y, 46);
      glow.addColorStop(0, "rgba(255,214,190,.75)");
      glow.addColorStop(1, "rgba(255,190,200,0)");
      c.save();
      c.globalAlpha = 1 - smooth(LAND + 0.2, LAND + 0.7, t);
      c.fillStyle = glow;
      c.fillRect(x - 46, y - 46, 92, 92);
      c.translate(x, y);
      c.rotate(Math.cos(this.clock * 1.5) * 0.8 * (1 - k));
      c.fillStyle = "#8a4a3c";
      c.beginPath();
      c.moveTo(0, -9);
      c.bezierCurveTo(9, -3, 7, 9, 0, 9);
      c.bezierCurveTo(-7, 9, -9, -3, 0, -9);
      c.fill();
      c.fillStyle = "rgba(255,225,205,.75)";
      c.beginPath();
      c.ellipse(-2.4, 0, 1.4, 4.2, 0.2, 0, 7);
      c.fill();
      c.restore();
    }
    const ring = clamp((t - LAND) / 1.5);
    if (ring > 0 && ring < 1) {
      c.strokeStyle = `rgba(255,214,200,${(1 - ring) * 0.7})`;
      c.lineWidth = 1.5;
      for (const m of [1, 0.6]) {
        c.beginPath();
        c.ellipse(bx, by, 130 * easeOut(ring) * m, 18 * easeOut(ring) * m, 0, 0, 7);
        c.stroke();
      }
    }
    // two seed leaves open, then make way for the sapling
    const up = easeOut((t - SPROUT) / 1.1);
    const fade = 1 - smooth(GROW + 0.3, GROW + 1.2, t);
    if (up > 0 && fade > 0) {
      const h = 34 * up;
      c.save();
      c.globalAlpha = fade;
      c.strokeStyle = "#9fc58a";
      c.lineCap = "round";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx + 5 * up, by - h * 0.5, bx, by - h);
      c.stroke();
      const open = easeOutBack((t - SPROUT - 0.5) / 0.9);
      for (const s of [-1, 1]) {
        c.save();
        c.translate(bx, by - h);
        c.rotate(s * lerp(0.1, 1.05, open));
        c.scale(open, open);
        c.fillStyle = s < 0 ? "#b7dba0" : "#8fbd7d";
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-9, -8, -7, -22, 0, -27);
        c.bezierCurveTo(7, -22, 9, -8, 0, 0);
        c.fill();
        c.restore();
      }
      c.restore();
    }
  }

  private wood(c: CanvasRenderingContext2D, S: number, g: number) {
    c.lineCap = c.lineJoin = "round";
    const pass = (style: (d: number) => string, off: number, ws: number, maxD: number) => {
      for (const b of this.tree.branches) {
        if (b.d > maxD) continue;
        const k = clamp((g - b.t0) / b.dur);
        if (k <= 0) continue;
        const girth = lerp(0.22, 1, smooth(0, 0.55, g - b.t0 + (g >= 1 ? 1 : 0)));
        const n = b.p.length - 1;
        const upto = k * n;
        c.strokeStyle = style(b.d);
        const at = (i: number): [number, number] => {
          const j = Math.min(Math.floor(i), n - 1);
          const o = off * lerp(b.w0, b.w1, i / n) * girth;
          return [(lerp(b.p[j][0], b.p[j + 1][0], i - j) + o) * S, (lerp(b.p[j][1], b.p[j + 1][1], i - j) + o * 0.3) * S];
        };
        if (b.d >= 4) {
          c.lineWidth = Math.max(0.7, ((b.w0 + b.w1) / 2) * S * girth * ws);
          c.beginPath();
          c.moveTo(...at(0));
          for (let i = 1; i < upto; i++) c.lineTo(...at(i));
          c.lineTo(...at(upto));
          c.stroke();
          continue;
        }
        for (let i = 0; i < upto; i += 0.5) {
          const flare = b.d === 0 ? 1 + 0.75 * Math.pow(1 - i / n, 5) : 1;
          c.lineWidth = Math.max(0.8, lerp(b.w0, b.w1, i / n) * S * girth * ws * flare);
          c.beginPath();
          c.moveTo(...at(i));
          c.lineTo(...at(Math.min(i + 0.5, upto)));
          c.stroke();
        }
      }
    };
    pass((d) => (d < 3 ? "#2a1630" : "#3b2140"), 0, 1, 9);
    pass(() => "#54304c", -0.16, 0.5, 4);
    pass(() => "#8a5668", -0.29, 0.13, 3);
  }

  private crown(c: CanvasRenderingContext2D, S: number, tone: number, k: number) {
    for (const b of this.tree.blooms) {
      if (b.tone !== tone) continue;
      const o = k >= 1 ? 1 : easeOutBack((k * 1.35 - b.t) / 0.35);
      if (o <= 0.01) continue;
      const s = b.s * S * 1.28 * o;
      c.save();
      c.translate(b.x * S, b.y * S);
      c.rotate(b.rot);
      c.drawImage(this.sprites[tone][b.k], -s, -s, s * 2, s * 2);
      c.restore();
    }
  }

  private foliage(c: CanvasRenderingContext2D, S: number, front: boolean, k: number) {
    for (const l of this.tree.leaves) {
      if (l.front !== front) continue;
      const o = k >= 1 ? 1 : easeOutBack((k * 1.35 - l.t) / 0.35);
      if (o <= 0.01) continue;
      const s = l.s * S * 1.28 * o;
      c.save();
      c.translate(l.x * S, l.y * S);
      c.rotate(l.rot);
      c.drawImage(this.greens[l.k], -s, -s, s * 2, s * 2);
      c.restore();
    }
  }

  private drawTree(bx: number, by: number) {
    const { c, t } = this;
    const S = this.size;
    const g = clamp((t - GROW + 0.4) / (GROWN - GROW));
    const k = clamp((t - BLOOM) / (DONE - BLOOM - 1));
    const leaf = clamp((t - LEAF) / (GROWN + 0.6 - LEAF));
    const scale = lerp(0.14, 1, smooth(0, 0.92, g));
    const paint = [
      (q: CanvasRenderingContext2D) => this.crown(q, S, 0, k),
      (q: CanvasRenderingContext2D) => this.wood(q, S, g),
      (q: CanvasRenderingContext2D) => this.foliage(q, S, false, leaf),
      (q: CanvasRenderingContext2D) => this.crown(q, S, 1, k),
      (q: CanvasRenderingContext2D) => this.crown(q, S, 2, k),
      (q: CanvasRenderingContext2D) => this.foliage(q, S, true, leaf),
    ];
    const still = g >= 1 && k >= 1;
    if (still && !this.cache) {
      // fully grown: flatten each layer once, then only sway the layers
      this.cache = paint.map((draw) => {
        const el = document.createElement("canvas");
        el.width = this.el.width;
        el.height = this.el.height;
        const q = el.getContext("2d")!;
        q.setTransform(this.dpr, 0, 0, this.dpr, bx * this.dpr, by * this.dpr);
        draw(q);
        return el;
      });
    }
    paint.forEach((draw, i) => {
      const sway = (Math.sin(this.clock * 0.8 + i * 0.5) * 0.004 + Math.sin(this.clock * 1.7 + i) * 0.002) * [1.4, 0.5, 1.2, 1.6, 2.2, 2.4][i] - this.petals.wind * 0.00006 * i;
      c.save();
      c.transform(1, 0, sway, 1, -sway * by, 0);
      if (still) c.drawImage(this.cache![i], 0, 0, this.W, this.H);
      else {
        c.translate(bx, by);
        c.scale(scale, scale);
        draw(c);
      }
      c.restore();
    });
  }
}
