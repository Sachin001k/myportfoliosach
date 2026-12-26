"use client";
import { useRef } from "react";
import { reducedMotion } from "@/lib/math";
import { DONE, Sakura } from "@/lib/sakura";
import { useLoop } from "@/lib/useCanvas";

const WAIT = 10; // seconds the seed drifts in the moonlight before it lands and grows

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLoop(root, () => {
    const s = new Sakura(canvas.current!);
    const copy = root.current!.querySelector<HTMLElement>(".hero-copy")!;
    const measure = () => {
      const wide = innerWidth >= 800;
      s.room = wide ? { left: copy.offsetLeft + copy.offsetWidth - 40, top: 76 } : { left: -innerWidth * 0.06, top: copy.offsetTop + copy.offsetHeight + 8 };
    };
    measure();
    document.fonts.ready.then(measure);
    const still = reducedMotion();
    if (still) s.finish();
    let waited = 0;
    let px = 0;
    const move = (e: PointerEvent) => {
      if (px) s.gust(e.clientX - px);
      px = e.clientX;
    };
    window.addEventListener("pointermove", move, { passive: true });
    let painted = false;
    return {
      frame(dt) {
        if (still) {
          if (!painted) s.frame(0);
          painted = true;
        } else {
          // only time spent looking at the home section counts
          if (s.t < 0 && scrollY < innerHeight * 0.5) waited += dt;
          if (s.t < 0 && waited >= WAIT) s.plant();
          s.drift = Math.min(waited / WAIT, 1);
          s.frame(dt);
        }
        root.current!.dataset.stage = s.t < 0 ? "wait" : s.t < DONE ? "grow" : "bloom";
      },
      resize() {
        measure();
        s.resize();
        painted = false;
      },
      stop: () => window.removeEventListener("pointermove", move),
    };
  });

  return (
    <section id="home" className="hero" ref={root}>
      <canvas ref={canvas} role="img" aria-label="A seed falls at night, grows into a cherry tree and blossoms at dawn" />
      <div className="hero-copy">
        <h1>
          <span>Sachin</span> <span>Kumar</span>
        </h1>
        <p>Software engineer, trained in aerospace at IIT Kanpur and IIT Bombay. I build web and mobile apps, and the backends that keep them honest.</p>
        <div className="actions">
          <a className="btn solid" href="#projects">See my projects</a>
          <a className="btn" href="#contact">Get in touch</a>
        </div>
      </div>

    </section>
  );
}
