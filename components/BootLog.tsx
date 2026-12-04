"use client";

import { useEffect } from "react";
import { projects, stats } from "@/data/profile";

/**
 * Overlay boot singkat pada kunjungan pertama per sesi. Tampil/hilangnya diatur
 * CSS (atribut `data-boot` dari skrip di <head>) sehingga tidak ada kedipan dan
 * tidak pernah menahan halaman lebih dari ±1 detik walau JavaScript gagal.
 */
export default function BootLog() {
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.boot !== "1") return;
    const finish = () => {
      delete html.dataset.boot;
      try {
        sessionStorage.setItem("portfolio-boot-v1", "1");
      } catch {
        /* sessionStorage may be unavailable */
      }
    };
    const timer = window.setTimeout(finish, 1100);
    const skip = () => {
      window.clearTimeout(timer);
      finish();
    };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  const date = stats.lastPush.slice(0, 10);
  const lines = [
    { c: "text-muted", s: "$ next start" },
    { c: "text-green", s: `✓ loaded ${projects.length} projects from github.com/Yosuanry0812` },
    { c: "text-green", s: `✓ ${stats.repos} public repositories · last push ${date}` },
    { c: "text-green", s: "✓ ready" },
  ];
  return (
    <div id="boot" aria-hidden="true">
      <div className="w-full max-w-xl font-mono text-sm leading-7">
        {lines.map((line, i) => (
          <p key={line.s} className={`bl ${line.c}`} style={{ "--i": i } as React.CSSProperties}>
            {line.s}
          </p>
        ))}
        <p className="bl mt-4 text-xs text-dim" style={{ "--i": 4 } as React.CSSProperties}>
          press any key to skip
        </p>
      </div>
    </div>
  );
}
