"use client";

import { useEffect, useRef, type ReactNode } from "react";

let observer: IntersectionObserver | null = null;
function shared() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer?.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
  }
  return observer;
}

/** Muncul sekali saat masuk layar. Murni CSS transition + satu IntersectionObserver bersama. */
export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = shared();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
