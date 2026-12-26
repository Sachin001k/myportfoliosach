"use client";
import { useRef } from "react";
import { journey, person } from "@/lib/content";
import { reducedMotion } from "@/lib/math";
import { useLoop } from "@/lib/useCanvas";

type V = React.CSSProperties;
const School = () => (
  <svg viewBox="0 0 320 210">
    <path className="ink" pathLength="1" d="M20 190H300M50 190V110H270V190M38 110L160 52 282 110ZM140 190V146H180V190M160 52V12" />
    <path className="flag" d="M160 12C174 6 186 20 204 13V33C186 40 174 26 160 32Z" />
    {[72, 106, 200, 234].map((x, i) => <rect key={x} className="lamp" style={{ "--i": i } as V} x={x} y="132" width="18" height="24" rx="2" />)}
  </svg>
);
const Thirty = () => (
  <svg viewBox="0 0 320 210">
    {Array.from({ length: 30 }, (_, i) => (
      <circle key={i} className={i === 17 ? "seat me" : "seat"} style={{ "--i": i } as V} cx={35 + (i % 6) * 50} cy={25 + Math.floor(i / 6) * 40} r="11" />
    ))}
  </svg>
);
const Wing = () => (
  <svg viewBox="0 0 320 210">
    {[["M0 34C90 34 110 18 180 26S280 50 320 50", 0], ["M0 66C70 66 90 34 170 46S280 84 320 86", 1], ["M0 96C50 96 62 52 160 68S280 118 320 122", 2], ["M0 138C60 138 90 150 170 156S270 158 320 158", 3], ["M0 172C80 172 120 184 180 186S270 186 320 186", 4]].map(([d, i]) => (
      <path key={i} className="stream" style={{ "--i": i } as V} d={d as string} />
    ))}
    <path className="solid" transform="rotate(9 160 110)" d="M60 110C62 84 104 80 150 86 196 92 232 102 262 110 232 118 196 128 150 134 104 140 62 136 60 110Z" />
  </svg>
);
const Glider = () => (
  <svg viewBox="0 0 320 210">
    {[60, 160, 260].map((x, i) => <path key={x} className="lift" style={{ "--i": i } as V} d={`M${x} 200C${x - 22} 172 ${x + 22} 150 ${x} 122`} />)}
    <g className="soar">
      <path className="solid" d="M160 62C120 62 60 52 8 34 60 62 120 78 150 80L155 134 130 146V152L160 147 190 152V146L165 134 170 80C200 78 260 62 312 34 260 52 200 62 160 62Z" />
      <path className="solid" d="M160 28C152 40 151 70 160 96 169 70 168 40 160 28Z" />
    </g>
  </svg>
);
const Ship = () => (
  <svg viewBox="0 0 320 210">
    <rect className="solid" x="14" y="16" width="210" height="150" rx="8" />
    {[[34, 40, 70], [50, 62, 110], [50, 84, 84], [66, 106, 100], [34, 128, 56]].map(([x, y, w], i) => <rect key={y} className="line" style={{ "--i": i } as V} x={x} y={y} width={w} height="9" rx="4.5" />)}
    <rect className="solid phone-box" x="212" y="52" width="84" height="146" rx="14" />
    {[72, 104, 136].map((y, i) => <rect key={y} className="line" style={{ "--i": i + 5 } as V} x="226" y={y} width="56" height="22" rx="5" />)}
  </svg>
);
const art = { school: School, thirty: Thirty, wing: Wing, glider: Glider, ship: Ship };

/** A flight path from school to software. The plane flies to wherever you have scrolled. */
export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useLoop(root, () => {
    const el = root.current!;
    const [route, trail] = [...svg.current!.querySelectorAll("path")] as SVGPathElement[];
    const plane = svg.current!.querySelector<SVGGElement>("g")!;
    const stops = [...el.querySelectorAll<HTMLElement>(".stop")];
    const still = reducedMotion();
    let total = 1;
    let at = 0;
    let ys: number[] = [];
    let table: number[] = [];
    const build = () => {
      const box = el.getBoundingClientRect();
      const pts = [...el.querySelectorAll(".node")].map((n) => {
        const b = n.getBoundingClientRect();
        return [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2];
      });
      ys = pts.map((p) => p[1]);
      const all = [[pts[0][0], pts[0][1] - (innerWidth < 800 ? 56 : 150)], ...pts];
      let d = `M${all[0]}`;
      for (let i = 1; i < all.length; i++) {
        const [ax, ay] = all[i - 1];
        const [bx, by] = all[i];
        d += `C${ax} ${ay + (by - ay) * 0.45} ${bx} ${by - (by - ay) * 0.45} ${bx} ${by}`;
      }
      route.setAttribute("d", d);
      trail.setAttribute("d", d);
      total = route.getTotalLength();
      trail.style.strokeDasharray = `${total}`;
      // the path only ever descends, so height maps to one distance along it
      table = Array.from({ length: 241 }, (_, i) => route.getPointAtLength((total * i) / 240).y);
    };
    const lengthAt = (y: number) => {
      const i = table.findIndex((v) => v >= y);
      if (i === 0) return 0;
      if (i < 0) return total;
      return (total * (i - 1 + (y - table[i - 1]) / (table[i] - table[i - 1] || 1))) / 240;
    };
    build();
    document.fonts.ready.then(build);
    return {
      resize: build,
      frame(dt) {
        const goal = still ? total : lengthAt(innerHeight * 0.6 - el.getBoundingClientRect().top);
        at += (goal - at) * (still ? 1 : Math.min(1, dt * 4));
        const p = route.getPointAtLength(at);
        const q = route.getPointAtLength(Math.max(0, at - 3));
        const o = route.getPointAtLength(Math.min(total, at + 3));
        trail.style.strokeDashoffset = `${total - at}`;
        plane.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${(Math.atan2(o.y - q.y, o.x - q.x) * 180) / Math.PI + 90})`);
        stops.forEach((s, i) => (s.dataset.on = String(p.y >= ys[i] - 70)));
      },
    };
  });

  return (
    <section id="journey" className="journey" ref={root} data-tone="blue">
      <div className="clouds" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <svg key={i} viewBox="0 0 260 90" style={{ "--i": i } as V}><path d="M36 84C-4 84-4 44 34 46 34 10 92 2 106 34 128 8 176 18 174 50 206 34 252 48 242 84Z" /></svg>
        ))}
      </div>
      <header>
        <h2>From aerospace to software</h2>
        <p className="lede">Aerospace taught me to model a system, test it, and plan for how it fails. I build software the same way.</p>
      </header>
      <svg ref={svg} className="flight" aria-hidden="true">
        <path /><path />
        <g><path d="M0-25C4-20 5-13 5-6L25 8V13L5 7 4 18 10 23V26L0 24-10 26V23L-4 18-5 7-25 13V8L-5-6C-5-13-4-20 0-25Z" /></g>
      </svg>
      <ol>
        {journey.map((s) => {
          const Art = s.art && art[s.art];
          return (
            <li key={s.title} className="stop" data-on="false">
              <div className="stop-copy">
                <h3>{s.title}</h3>
                <p className="line">{s.role}</p>
                <p>{s.body}</p>
                {!Art && (
                  <div className="actions">
                    <a className="btn solid" href="#contact">Talk to me about a role</a>
                    <a className="btn" href={person.linkedin} target="_blank" rel="noreferrer">See my LinkedIn</a>
                  </div>
                )}
              </div>
              <i className="node" />
              {Art && <div className="stop-art" aria-hidden="true"><Art /></div>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
