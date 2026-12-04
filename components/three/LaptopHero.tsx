"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Play } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useMotionPreference } from "@/lib/use-motion-preference";
import LaptopFallback from "./LaptopFallback";
import type { LaptopControl } from "./LaptopScene";

const LaptopScene = dynamic(() => import("./LaptopScene"), { ssr: false });

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

type NetworkInformation = { saveData?: boolean };

/**
 * Perangkat yang sebaiknya tidak memuat 3D otomatis: layar ponsel, mode hemat data,
 * RAM <= 2 GB, atau CPU <= 2 inti. Di sini 3D tetap ada, tetapi dimulai lewat tombol.
 */
function prefersLite() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: NetworkInformation };
  if (window.matchMedia("(max-width: 767px)").matches) return true;
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return true;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) return true;
  return false;
}

export default function LaptopHero() {
  const { t } = useI18n();
  const motionOff = useMotionPreference();
  const root = useRef<HTMLDivElement>(null);
  const control = useRef<LaptopControl>({ theta: 0, phi: 0, dragging: false, lastInteract: 0, invalidate: () => {} });
  const drag = useRef({ x: 0, y: 0 });
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);
  const [lite, setLite] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  // Chunk 3D dimuat saat halaman selesai dimuat dan idle, atau pada interaksi pertama.
  // Perangkat lemah/ponsel tidak memuat otomatis; pengunjung memulainya lewat tombol.
  useEffect(() => {
    if (!hasWebGL()) {
      setFailed(true);
      return;
    }
    if (prefersLite()) {
      setLite(true);
      return;
    }
    let timer = 0;
    const events = ["pointerdown", "pointermove", "keydown", "scroll"] as const;
    const cleanup = () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("load", arm);
    };
    function start() {
      cleanup();
      setLoad(true);
    }
    function arm() {
      timer = window.setTimeout(start, 2500);
    }
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return cleanup;
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.01 });
    observer.observe(el);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const onFail = useCallback(() => setFailed(true), []);
  const onReady = useCallback(() => setReady(true), []);
  // Kecepatan render terlalu rendah: kembali ke laptop datar agar halaman tetap lancar.
  const onSlow = useCallback(() => {
    setSlow(true);
    setFailed(true);
  }, []);
  const startLite = () => {
    setLite(false);
    setLoad(true);
  };

  const touch = () => {
    control.current.lastInteract = performance.now();
    control.current.invalidate();
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    control.current.dragging = true;
    drag.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    touch();
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const c = control.current;
    if (!c.dragging) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = { x: event.clientX, y: event.clientY };
    c.theta = Math.max(-0.9, Math.min(0.9, c.theta + dx * 0.006));
    if (event.pointerType === "mouse") c.phi = Math.max(-0.25, Math.min(0.3, c.phi + dy * 0.004));
    touch();
  };
  const up = () => {
    control.current.dragging = false;
    touch();
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const c = control.current;
    if (event.key === "ArrowLeft") c.theta = Math.max(-0.9, c.theta - 0.2);
    else if (event.key === "ArrowRight") c.theta = Math.min(0.9, c.theta + 0.2);
    else if (event.key === "Home") {
      c.theta = 0;
      c.phi = 0;
    } else return;
    event.preventDefault();
    touch();
  };

  const showCanvas = load && !failed;

  return (
    <figure className="w-full">
      <div
        ref={root}
        role="group"
        aria-roledescription="3D laptop"
        aria-label={t("hero.fig.sr")}
        tabIndex={0}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        style={{
          touchAction: "pan-y",
          WebkitMaskImage: "radial-gradient(ellipse 72% 70% at 50% 52%, #000 55%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 72% 70% at 50% 52%, #000 55%, transparent 100%)",
        }}
        className="relative h-[260px] w-full cursor-grab sm:h-[340px] select-none overflow-hidden active:cursor-grabbing md:h-[520px]"
      >
        <div className={`absolute inset-0 p-2 transition-opacity duration-300 ${ready && !failed ? "opacity-0" : "opacity-100"}`}>
          <LaptopFallback />
        </div>
        {showCanvas ? (
          <LaptopScene
            motionOff={motionOff}
            active={visible && !tabHidden}
            control={control.current}
            onReady={onReady}
            onFail={onFail}
            onSlow={onSlow}
          />
        ) : null}
        {lite && !failed ? (
          <div className="absolute inset-x-0 bottom-3 flex justify-center">
            <button
              type="button"
              onClick={startLite}
              onPointerDown={(e) => e.stopPropagation()}
              className="btn min-h-[44px] bg-bg/80 backdrop-blur"
            >
              <Play size={14} aria-hidden="true" />
              {t("hero.load3d")}
            </button>
          </div>
        ) : null}
      </div>
      <figcaption className="mt-3 font-mono text-xs text-dim">
        {failed ? (slow ? t("fallback.slow") : t("fallback.canvas")) : lite ? t("hero.fig.lite") : t("hero.fig")}
      </figcaption>
    </figure>
  );
}
