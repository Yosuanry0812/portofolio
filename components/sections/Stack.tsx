"use client";

import { useMemo } from "react";
import { skills } from "@/data/profile";
import { useGitHub } from "@/lib/github-client";
import { useI18n } from "@/lib/i18n";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";

const languageColor: Record<string, string> = {
  TypeScript: "var(--blue)",
  JavaScript: "var(--green)",
  PHP: "var(--red)",
  Blade: "#b4443f",
};

const groupAccent = ["var(--blue)", "var(--green)", "var(--red)", "var(--blue)", "var(--green)"];

export default function Stack() {
  const { t, lang } = useI18n();
  const github = useGitHub();

  const languages = useMemo(() => {
    const counts = github.repositories
      .filter((r) => !r.fork && r.language)
      .reduce<Record<string, number>>((acc, r) => {
        acc[r.language as string] = (acc[r.language as string] ?? 0) + 1;
        return acc;
      }, {});
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count, share: (count / total) * 100, rel: (count / max) * 100 }));
  }, [github.repositories]);

  const fetched = new Date(github.fetchedAt).toLocaleDateString(
    lang === "id" ? "id-ID" : "en-GB",
    { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Makassar" },
  );

  return (
    <section id="section-stack" aria-labelledby="stack" className="section">
      <div className="container-x">
        <SectionHeader
          num="03"
          file="stack.ts"
          path="stack"
          id="stack"
          title={t("stack.title")}
          sub={t("stack.sub")}
        />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {skills.map((group, gi) => (
              <Reveal key={group.grup} delay={gi * 0.05} className={gi === 0 ? "h-full sm:col-span-2" : "h-full"}>
                <section className="panel h-full p-5" aria-label={group.grup}>
                  <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
                    <span aria-hidden="true" className="h-2 w-2" style={{ background: groupAccent[gi % groupAccent.length] }} />
                    {group.grup}
                    <span className="ml-auto text-dim">{String(group.items.length).padStart(2, "0")}</span>
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2 font-mono text-[0.8125rem]">
                    {group.items.map((item) => (
                      <li key={item} className="border border-line bg-bg px-2.5 py-1 text-fg transition-colors hover:border-line-strong">
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="panel h-full p-5 md:p-6">
              <p className="label">{t("stack.langs")}</p>
              <ul className="mt-6 space-y-4 font-mono text-[0.8125rem]">
                {languages.map((l) => (
                  <li key={l.name}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-fg">{l.name}</span>
                      <span className="text-dim">
                        {l.count} · {l.share.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-line" role="presentation">
                      <div
                        className="h-full"
                        style={{ width: `${l.rel}%`, background: languageColor[l.name] ?? "var(--fg-dim)" }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-line pt-4 font-mono text-xs text-dim">
                {t("stack.source", { date: fetched })}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
