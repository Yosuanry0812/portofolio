"use client";

import { useEffect, useState } from "react";
import { useGitHub } from "@/lib/github-client";
import { useI18n } from "@/lib/i18n";
import { daysSince } from "@/lib/format";
import { setMotionEnabled, useMotionPreference } from "@/lib/use-motion-preference";

/** Bar status bawah ala editor kode (desktop saja). */
export default function StatusBar() {
  const { t, lang, setLang } = useI18n();
  const github = useGitHub();
  const motionOff = useMotionPreference();
  const [clock, setClock] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      setClock(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Makassar",
        }).format(new Date()),
      );
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const repos = github.repositories.filter((r) => !r.fork);
  const lastPush = repos.map((r) => r.updatedAt).sort().at(-1);
  let when = "";
  if (lastPush && now !== null) {
    const d = daysSince(lastPush, now);
    when = d === 0 ? t("time.today") : t("time.days", { n: d });
  }

  return (
    <div className="status-bar fixed inset-x-0 bottom-0 z-40 hidden h-[26px] items-center border-t border-line bg-raised font-mono text-[0.6875rem] text-dim lg:flex">
      <div className="container-x flex items-center justify-between">
        <p className="flex items-center gap-4">
          <span className="text-muted">⎇ main</span>
          <span>
            <span className="text-green" aria-hidden="true">●</span> {t("status.online")}
          </span>
          <span>Bali · UTC+8{clock ? ` · ${clock}` : ""}</span>
          <span>{t("status.repos", { n: repos.length })}</span>
          {when ? <span>{t("status.push", { when })}</span> : null}
        </p>
        <p className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLang(lang === "id" ? "en" : "id")}
            className="transition-colors hover:text-fg"
            aria-label={t("nav.lang")}
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => setMotionEnabled(motionOff)}
            aria-pressed={!motionOff}
            className="transition-colors hover:text-fg"
          >
            {t("status.motion")}: {motionOff ? t("status.off") : t("status.on")}
          </button>
        </p>
      </div>
    </div>
  );
}
