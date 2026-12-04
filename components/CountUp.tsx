"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/lib/use-motion-preference";

/** Angka naik dari 0 sekali saat terlihat. Server dan no-JS menampilkan nilai akhir. */
export default function CountUp({ value }: { value: number }) {
  const off = useMotionPreference();
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const played = useRef(false);

  useEffect(() => {
    if (off) {
      setShown(value);
      return;
    }
    if (played.current) {
      setShown(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played.current) return;
        played.current = true;
        observer.disconnect();
        const startAt = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - startAt) / 900);
          setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        setShown(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, off]);

  return <span ref={ref}>{shown.toLocaleString("en-US")}</span>;
}
