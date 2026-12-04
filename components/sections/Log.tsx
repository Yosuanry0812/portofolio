"use client";

import { ArrowUpRight } from "lucide-react";
import { experience, profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";
import GitHubActivity from "@/components/GitHubActivity";
import LazyMount from "@/components/LazyMount";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";

export default function Log() {
  const { t, bi } = useI18n();
  return (
    <section id="section-log" aria-labelledby="log" className="section">
      <div className="container-x">
        <SectionHeader
          num="04"
          file="git.log"
          path="log"
          id="log"
          title={t("log.title")}
          sub={t("log.sub")}
        />
        <ol className="relative max-w-3xl">
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-[5px] top-2 w-px bg-line-strong"
          />
          {experience.map((item) => (
            <li key={`${item.tempat}-${item.periode.en}-${item.posisi.en}`} className="relative pb-10 pl-9 last:pb-0">
              <span
                aria-hidden="true"
                className={`absolute left-0 top-[7px] h-[11px] w-[11px] rounded-full border-2 border-bg ${
                  item.terbaru ? "bg-green" : "bg-line-strong"
                }`}
              />
              <Reveal>
                <p className="font-mono text-xs text-dim">{bi(item.periode)}</p>
                <h3 className="mt-1 text-lg font-semibold">
                  {bi(item.posisi)} <span className="text-dim">·</span>{" "}
                  <span className="text-muted">{item.tempat}</span>
                </h3>
                <p className="mt-1 max-w-[60ch] text-muted">{bi(item.deskripsi)}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-20">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-dim">{t("log.activity")}</p>
            <a
              href={`https://github.com/${profile.githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-u inline-flex min-h-[44px] items-center gap-1 font-mono text-sm"
            >
              {t("log.profile")}
              <ArrowUpRight size={14} />
            </a>
          </div>
          <LazyMount minHeight={196}>
            <GitHubActivity />
          </LazyMount>
        </div>
      </div>
    </section>
  );
}
