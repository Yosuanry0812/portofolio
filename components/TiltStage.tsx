"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { useMotionPreference } from "@/lib/use-motion-preference";

/**
 * Memiringkan anak-anaknya hingga `max` derajat mengikuti pointer mouse, dengan
 * pergerakan halus (lerp per frame). Tidak aktif di layar sentuh atau saat animasi dimatikan.
 */
export default function TiltStage({
  children,
  className = "",
  max = 5,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const off = useMotionPreference();
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  const tick = () => {
    const c = current.current;
    const t = target.current;
    c.x += (t.x - c.x) * 0.14;
    c.y += (t.y - c.y) * 0.14;
    if (card.current)
      card.current.style.transform = `rotateX(${c.x.toFixed(3)}deg) rotateY(${c.y.toFixed(3)}deg)`;
    if (Math.abs(t.x - c.x) > 0.01 || Math.abs(t.y - c.y) > 0.01)
      frame.current = requestAnimationFrame(tick);
    else frame.current = 0;
  };
  const kick = () => {
    if (!frame.current) frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    if (off && card.current) {
      target.current = { x: 0, y: 0 };
      current.current = { x: 0, y: 0 };
      card.current.style.transform = "";
    }
  }, [off]);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (off || event.pointerType !== "mouse") return;
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    target.current = { x: -py * max * 2, y: px * max * 2 };
    el.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(py + 0.5) * 100}%`);
    kick();
  };
  const leave = () => {
    target.current = { x: 0, y: 0 };
    kick();
  };

  return (
    <div
      ref={root}
      className={`tilt-scene group relative ${className}`}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <div ref={card} className="tilt-card">
        {children}
      </div>
    </div>
  );
}
