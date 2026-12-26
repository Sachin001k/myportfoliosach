import type { Fork } from "@/lib/github";
import InView from "./InView";

const word = { open: "In review", merged: "Merged", closed: "Closed" };

function Flower({ bud }: { bud: boolean }) {
  if (bud)
    return (
      <g className="bud">
        <path d="M0 4C-9 0-8-13 0-20 8-13 9 0 0 4Z" fill="#e67fa3" />
        <path d="M0 4C-8 3-8-5-5-8-3-2 0 0 0 4ZM0 4C8 3 8-5 5-8 3-2 0 0 0 4Z" fill="#6d3350" />
      </g>
    );
  return (
    <g className="flower">
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <path style={{ "--i": i } as React.CSSProperties} d="M0 0C-21-10-19-34-5-37L0-31 5-37C19-34 21-10 0 0Z" fill={i % 2 ? "#f6a8c3" : "#f9bdd2"} />
        </g>
      ))}
      <circle r="4" fill="#b83a66" />
    </g>
  );
}

export default function OpenSource({ forks }: { forks: Fork[] }) {
  const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  return (
    <section id="open-source" className="oss" data-tone="light">
      <h2>Open source</h2>
      <p className="lede">Each bud is a project I have forked and plan to work on. When I open a pull request there, the bud turns into a blossom.</p>
      <ul>
        {forks.map((f, i) => {
          const bud = !f.pulls.length;
          return (
            <InView key={f.repo} className={bud ? "fork" : "fork open"}>
              <svg className="limb" viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true">
                <path d={i % 2 ? "M30 0C22 30 38 70 30 100" : "M30 0C38 30 22 70 30 100"} pathLength="1" />
              </svg>
              <svg className="twig" viewBox="0 0 150 110" aria-hidden="true">
                <path d="M30 104C44 84 78 88 104 52" pathLength="1" />
                <path className="thin" d="M66 82C74 66 72 56 80 44" pathLength="1" />
                <g transform={`translate(104 52) rotate(28) scale(${bud ? 1 : 1.35})`}><Flower bud={bud} /></g>
                <g transform={`translate(80 44) rotate(-12) scale(${bud ? 0.6 : 0.5})`}><Flower bud /></g>
              </svg>
              <div className="fork-copy">
                <h3><a href={`https://github.com/${f.repo}`} target="_blank" rel="noreferrer">{f.name}</a></h3>
                <p>{f.about}. {f.lang}, {compact.format(f.stars)} stars.</p>
                {f.pulls.map((p) => (
                  <a key={p.url} className="pull" href={p.url} target="_blank" rel="noreferrer">
                    <span data-state={p.state}>{word[p.state]}</span>{p.title}
                  </a>
                ))}
                {f.repo === "electron/electron" && !bud && (
                  <p className="note">Earlier attempts at this issue added new native code. A maintainer had noted that apps could already do it, so I wrote the missing guide and a runnable example instead.</p>
                )}
                {bud && <a className="quiet" href={f.fork} target="_blank" rel="noreferrer" aria-label={`My fork of ${f.name}`}>My fork</a>}
              </div>
            </InView>
          );
        })}
      </ul>
    </section>
  );
}
