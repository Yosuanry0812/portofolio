"use client";

import Image from "next/image";
import { Download } from "lucide-react";
import { about, profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";

export default function About() {
  const { t, bi } = useI18n();
  return (
    <section id="section-about" aria-labelledby="about" className="section">
      <div className="container-x">
        <SectionHeader
          num="02"
          file="README.md"
          path="about"
          id="about"
          title={t("about.title")}
        />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-4">
            <figure>
              <div className="photo-gray relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-sm border border-line bg-raised">
                <Image
                  src={profile.foto}
                  alt={t("about.photoAlt")}
                  fill
                  sizes="(min-width: 1024px) 380px, 90vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 font-mono text-xs text-dim">
                Yosua_foto.jpg · 1 of 1
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6">
            <div className="panel">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-xs text-dim">
                <span>{t("about.file")}</span>
                <span>utf-8</span>
              </div>
              <div className="p-6 md:p-8">
                <p className="font-mono text-sm text-blue">## {t("about.title").toLowerCase()}</p>
                <div className="mt-5 space-y-4 text-base leading-7 text-fg md:text-lg md:leading-8">
                  {about.paragraphs.map((p) => (
                    <p key={p.en}>{bi(p)}</p>
                  ))}
                </div>
                <dl className="mt-8 grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-line pt-6 font-mono text-[0.8125rem]">
                  {about.info.map((row) => (
                    <div key={row.key} className="contents">
                      <dt className="text-dim">- {row.key}:</dt>
                      <dd className="text-fg">{bi(row.value)}</dd>
                    </div>
                  ))}
                </dl>
                <a href={profile.cvUrl} download className="btn mt-8">
                  <Download size={16} />
                  {t("about.cv")}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
