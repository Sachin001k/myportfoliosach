"use client";
import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/lib/content";

const steps = ["Read the document", "Design", "You approve", "Build and test", "You approve", "Release"];
function Shot({ p }: { p: Project }) {
  if (p.id === "autoship")
    return (
      <div className="pipeline">
        {steps.map((s, i) => <span key={i} className={s === "You approve" ? "gate" : ""} style={{ "--i": i } as React.CSSProperties}>{s}</span>)}
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/projects/${p.id}.webp`} width={1280} height={860} alt={`${p.name} home page`} loading="lazy" />;
}

export default function Projects() {
  const list = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    list.current!.querySelectorAll("li").forEach((l) => io.observe(l));
    return () => io.disconnect();
  }, []);
  return (
    <section id="projects" className="projects" data-tone="light">
      <h2>Projects</h2>
      <div className="split">
        <ol ref={list}>
          {projects.map((p, i) => (
            <li key={p.id} data-i={i} data-on={i === on} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>
              <h3>{p.name}</h3>
              <div className="inline-shot"><Shot p={p} /></div>
              <p className="line">{p.line}</p>
              <p>{p.body}</p>
              <p className="stack">{p.stack}</p>
              <p className="links">
                {p.live && <a href={p.live} target="_blank" rel="noreferrer" aria-label={`Visit ${p.name}`}>Visit site</a>}
                <a href={p.code} target="_blank" rel="noreferrer" aria-label={`Read the code of ${p.name}`}>Read the code</a>
              </p>
            </li>
          ))}
        </ol>
        <div className="preview" aria-hidden="true">
          {projects.map((p, i) => <div key={p.id} data-on={i === on}><Shot p={p} /></div>)}
        </div>
      </div>
    </section>
  );
}
