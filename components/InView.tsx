"use client";
import { useEffect, useRef, useState } from "react";

export default function InView({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setOn(true);
      io.disconnect();
    }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <li ref={ref} className={className} data-in={on}>{children}</li>;
}
