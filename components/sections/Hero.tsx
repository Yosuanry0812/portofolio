"use client";

import { ArrowDown, ArrowUpRight, Download, Mail } from "lucide-react";
import { profile, projects } from "@/data/profile";
import { useGitHub } from "@/lib/github-client";
import { useI18n } from "@/lib/i18n";
import LaptopHero from "@/components/three/LaptopHero";
import CountUp from "@/components/CountUp";
import Terminal from "@/components/Terminal";

export default function Hero() {
  const { t } = useI18n();
  const github = useGitHub();
  const repos = github.repositories.filter((r) => !r.fork).length;
  const languages = github.repositories.reduce<Record<string, number>>((acc, r) => {
    if (r.language) acc[r.language] = (acc[r.language] ?? 0) + 1;
    return acc;
  }, {});
  const topLanguage =
    Object.entries(languages).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "TypeScript";

  const [before, after] = t("hero.l2", { real: "\u0000" }).split("\u0000");

  return (
    <section id="top" className="relative z-[1] pb-0 pt-10 md:pt-16">
      <div className="container-x">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label fade-in" style={{ "--d": "0ms" } as React.CSSProperties}>
              {t("hero.label")}
            </p>
            <p
              className="fade-in mt-4 inline-flex items-center gap-2 border border-line bg-raised px-3 py-1.5 font-mono text-xs text-muted"
              style={{ "--d": "60ms" } as React.CSSProperties}
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green" />
              {t("hero.avail")}
            </p>
            <h1 className="h1 mt-6">
              <span className="line-in" style={{ "--i": 0 } as React.CSSProperties}>
                {t("hero.l1")}
              </span>
              <span className="line-in" style={{ "--i": 1 } as React.CSSProperties}>
                {before}
                <span className="text-red">{t("hero.l2.word")}</span>
                {after}
                <span className="cursor" aria-hidden="true" />
              </span>
            </h1>
            <p
              className="fade-in mt-8 max-w-[52ch] text-base text-muted md:text-lg"
              style={{ "--d": "420ms" } as React.CSSProperties}
            >
              {t("hero.p")}
            </p>
            <div
              className="fade-in mt-8 flex flex-wrap items-center gap-3"
              style={{ "--d": "520ms" } as React.CSSProperties}
            >
              <a href="#section-contact" className="btn btn-primary">
                <Mail size={16} />
                {t("hero.cta.contact")}
              </a>
              <a href="#section-projects" className="btn">
                {t("hero.cta.projects")}
                <ArrowDown size={16} />
              </a>
              <a href={profile.cvUrl} download className="btn">
                <Download size={16} />
                {t("hero.cta.cv")}
              </a>
              <a
                href={`https://github.com/${profile.githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-u inline-flex min-h-[44px] items-center gap-1 font-mono text-sm"
              >
                {t("hero.cta.github")}
                <ArrowUpRight size={14} />
              </a>
            </div>
            <p className="mt-10 max-w-[56ch] font-mono text-xs text-dim">{t("hero.term")}</p>
            <Terminal />
          </div>
          <div className="lg:col-span-6">
            <LaptopHero />
          </div>
        </div>

        <dl className="mt-14 grid grid-cols-2 border-l border-t border-line md:mt-20 md:grid-cols-4">
          {[
            { v: <CountUp value={repos} />, l: t("meta.repos") },
            { v: <CountUp value={github.totalContributions} />, l: t("meta.contrib") },
            { v: <CountUp value={projects.length} />, l: t("meta.projects") },
            { v: topLanguage, l: t("meta.lang") },
          ].map((item) => (
            <div key={item.l} className="flex flex-col-reverse justify-end border-b border-r border-line p-5 md:p-6">
              <dt className="label mt-2">{item.l}</dt>
              <dd className="min-w-0 break-words font-mono text-xl text-fg sm:text-2xl md:text-3xl">{item.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
