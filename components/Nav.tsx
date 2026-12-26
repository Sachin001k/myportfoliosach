"use client";
import { useEffect, useState } from "react";

const links = [["about", "About"], ["journey", "Journey"], ["work", "What I do"], ["projects", "Projects"], ["open-source", "Open source"], ["contact", "Contact"]];

export default function Nav() {
  const [at, setAt] = useState("home");
  const [tone, setTone] = useState("dark");
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      setAt(e.target.id);
      setTone((e.target as HTMLElement).dataset.tone ?? "dark");
    }), { rootMargin: "-32px 0px -95% 0px" });
    document.querySelectorAll("main > section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return (
    <header className="nav" data-tone={tone} data-top={at === "home"}>
      <a href="#home">Sachin Kumar</a>
      <nav aria-label="Sections">
        {links.map(([id, l]) => <a key={id} href={`#${id}`} aria-current={at === id ? "true" : undefined}>{l}</a>)}
      </nav>
    </header>
  );
}
