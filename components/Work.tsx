"use client";
import { useEffect, useRef, useState } from "react";
import { scenes } from "@/lib/content";
import { clamp } from "@/lib/math";
import Circuit from "./Circuit";

const Web = () => (
  <div className="v-web">
    <pre aria-hidden="true">
      {["<Page>", "  <Header />", "  <Hero title={copy} />", "  <Grid>", "    <Card /> <Card />", "    <Card /> <Card />", "  </Grid>", "</Page>"].map((l, i) => (
        <code key={i} style={{ "--i": i } as React.CSSProperties}>{l}</code>
      ))}
    </pre>
    <div className="browser">
      <i className="bar" />
      <i className="nav" /><i className="big" /><i className="side" />
      <i className="card" /><i className="card" /><i className="card" /><i className="card" />
    </div>
  </div>
);
const Mobile = () => (
  <div className="v-mobile">
    <div className="phone">
      <b>Today</b>
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /><circle cx="50" cy="50" r="40" pathLength="1" /></svg>
      {["Walk 30 minutes", "Drink water", "Sleep by 11"].map((l, i) => (
        <div className="habit" key={l} style={{ "--i": i } as React.CSSProperties}>
          <svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" pathLength="1" /></svg>{l}
        </div>
      ))}
    </div>
    <div className="phone back"><b>History</b>{[40, 62, 55, 78, 90].map((h, i) => <i key={i} style={{ "--h": h, "--i": i } as React.CSSProperties} />)}</div>
  </div>
);
const Backend = () => (
  <svg className="v-backend" viewBox="0 0 560 400" role="img" aria-label="A request passes through the API and a row policy. Only the owner's rows come back from PostgreSQL.">
    <path className="wire" d="M120 90H220M340 90H420V170M420 230V282H330" pathLength="1" />
    <path className="wire back" d="M200 215V120" pathLength="1" />
    <circle className="packet" r="8" />
    <g className="node"><rect x="10" y="55" width="110" height="70" rx="8" /><text x="65" y="95">App</text></g>
    <g className="node"><rect x="220" y="55" width="120" height="70" rx="8" /><text x="280" y="95">API</text></g>
    <g className="node gate"><rect x="350" y="170" width="140" height="60" rx="30" /><text x="420" y="206">Row policy</text></g>
    <g className="table">
      <rect x="70" y="215" width="260" height="170" rx="8" />
      <text x="88" y="244">health_checks</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className={i % 2 ? "row mine" : "row"}>
          <rect x="82" y={258 + i * 30} width="236" height="24" rx="4" />
          <text x="94" y={275 + i * 30}>{i % 2 ? "yours" : "someone else's"}</text>
        </g>
      ))}
    </g>
  </svg>
);
const Design = () => (
  <svg className="v-design" viewBox="0 0 560 400" role="img" aria-label="UML diagram of the observer pattern: a subject notifies its observers.">
    <path className="wire" d="M200 80H350" pathLength="1" />
    <path className="wire" d="M100 250V135M430 135V200M430 200H300V260M430 200H490V260" pathLength="1" />
    <path className="head" d="M430 120l-9 16h18zM100 122l-9 16h18z" />
    {([[20, 25, 180, 95, "Subject", "attach(observer)", "notify()"], [350, 25, 170, 95, "Observer", "update(event)", ""], [15, 250, 175, 95, "OrderService", "placeOrder()", "notify()"], [215, 260, 155, 80, "EmailSender", "update(event)", ""], [395, 260, 155, 80, "StockKeeper", "update(event)", ""]] as const).map(([x, y, w, h, n, a, b], i) => (
      <g key={n} className="uml" style={{ "--i": i } as React.CSSProperties}>
        <rect x={x} y={y} width={w} height={h} rx="4" />
        <path d={`M${x} ${y + 34}h${w}`} />
        <text className="t" x={x + w / 2} y={y + 23}>{n}</text>
        <text x={x + 14} y={y + 56}>{a}</text>
        <text x={x + 14} y={y + 78}>{b}</text>
      </g>
    ))}
  </svg>
);
const visuals = { web: Web, mobile: Mobile, backend: Backend, design: Design };

/** On wide screens the stage pins and scroll moves through the scenes. On small ones they stack. */
export default function Work() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const on = () => {
      const r = el.getBoundingClientRect();
      progress.current = clamp(-r.top / Math.max(1, r.height - innerHeight));
      setActive(Math.min(scenes.length - 1, Math.floor(progress.current * scenes.length)));
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, []);

  const go = (i: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((i + 0.5) / scenes.length) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <section id="work" className="work" ref={root} data-tone="blue">
      <div className="stage">
        <Circuit progress={progress} />
        <div className="stage-in">
          <h2>What I do</h2>
          <div className="scenes">
            {scenes.map((s, i) => {
              const V = visuals[s.id];
              return (
                <article key={s.id} className="scene" data-on={i === active} data-past={i < active}>
                  <div className="scene-copy">
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                    <p className="stack">{s.stack}</p>
                  </div>
                  <div className="visual"><V /></div>
                </article>
              );
            })}
          </div>
          <div className="picker">
            {scenes.map((s, i) => (
              <button key={s.id} aria-current={i === active} onClick={() => go(i)}>{s.title}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
