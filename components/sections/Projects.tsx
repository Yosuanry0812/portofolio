"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  projects,
  type Project,
  type ProjectCategory,
} from "@/data/profile";
import { useGitHub } from "@/lib/github-client";
import { useI18n } from "@/lib/i18n";
import PhoneWindow from "@/components/PhoneWindow";
import DeviceSet from "@/components/DeviceSet";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";
import TiltStage from "@/components/TiltStage";

type Filter = "all" | ProjectCategory;
const filters: Filter[] = ["all", "web", "mobile", "immersive"];
const FEATURED = 4;

function Diff({ project }: { project: Project }) {
  const { bi } = useI18n();
  if (!project.highlights?.length && !project.pending) return null;
  return (
    <div className="panel mt-6 overflow-hidden font-mono text-[0.8125rem] leading-6">
      {project.highlights?.map((h) => (
        <div key={h.en} className="flex gap-3 bg-green-soft px-3 py-1">
          <span aria-hidden="true" className="select-none text-green">
            +
          </span>
          <span className="min-w-0 text-fg">{bi(h)}</span>
        </div>
      ))}
      {project.pending ? (
        <div className="flex gap-3 bg-red-soft px-3 py-1">
          <span aria-hidden="true" className="select-none text-red">
            -
          </span>
          <span className="min-w-0 text-fg">{bi(project.pending)}</span>
        </div>
      ) : null}
    </div>
  );
}

function ProjectRow({
  project,
  index,
  flip,
}: {
  project: Project;
  index: number;
  flip: boolean;
}) {
  const { t, bi } = useI18n();
  const alt = `${t("project.window.alt", { name: project.judul })}. ${bi(project.imageAlt)}`;
  const target = project.demo || project.repo;
  return (
    <article className="grid grid-cols-1 items-center gap-10 border-t border-line py-14 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-8 lg:py-20">
      <div className={`lg:col-span-5 ${flip ? "lg:order-2" : ""}`}>
        <Reveal>
          <p className="font-mono text-xs text-dim">
            P/{String(index + 1).padStart(2, "0")} · {project.tahun}
          </p>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            {project.judul}
          </h3>
          <p className="mt-4 max-w-[52ch] text-muted">{bi(project.deskripsi)}</p>
          <Diff project={project} />
          <dl className="mt-6 grid grid-cols-[84px_minmax(0,1fr)] gap-x-4 gap-y-2 font-mono text-[0.8125rem]">
            <dt className="text-dim">{t("projects.stack")}</dt>
            <dd className="text-fg">{project.tech.join(" · ")}</dd>
            <dt className="text-dim">{t("projects.role")}</dt>
            <dd className="text-fg">{bi(project.role)}</dd>
            <dt className="text-dim">{t("projects.status")}</dt>
            <dd className={project.demo ? "text-green" : "text-muted"}>
              {project.demo ? "● " + t("projects.live") : "○ " + t("projects.sourceOnly")}
            </dd>
            {project.demoNote ? (
              <>
                <dt className="text-dim">{t("projects.note")}</dt>
                <dd className="min-w-0 text-muted">{bi(project.demoNote)}</dd>
              </>
            ) : null}
            <dt className="text-dim">{t("projects.commit")}</dt>
            <dd>
              <a
                href={`${project.repo}/commit/${project.commit}`}
                target="_blank"
                rel="noopener noreferrer"
                className="-my-2 inline-block py-2 text-muted underline decoration-line-strong underline-offset-4 hover:text-fg"
              >
                {project.commit.slice(0, 7)}
              </a>
            </dd>
          </dl>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-sm">
            {project.demo ? (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="link-u inline-flex min-h-[44px] items-center gap-1"
              >
                {t("projects.demo")}
                <ArrowUpRight size={14} />
              </a>
            ) : null}
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="link-u inline-flex min-h-[44px] items-center gap-1"
            >
              {t("projects.source")}
              <ArrowUpRight size={14} />
            </a>
          </div>
        </Reveal>
      </div>
      <div className={`lg:col-span-7 ${flip ? "lg:order-1" : ""}`}>
        <Reveal delay={0.08}>
          <a
            href={target}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            className="block"
          >
            <TiltStage>
              {project.kategori === "mobile" ? (
                <PhoneWindow project={project} alt={alt} />
              ) : (
                <DeviceSet project={project} alt={alt} priority={index === 0} />
              )}
            </TiltStage>
          </a>
        </Reveal>
      </div>
    </article>
  );
}

function IndexCard({ project }: { project: Project }) {
  const { t, bi } = useI18n();
  return (
    <li className="group flex flex-col border border-line bg-raised transition-colors duration-200 hover:border-line-strong">
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-bg">
        <Image
          src={project.image}
          alt={t("project.window.alt", { name: project.judul }) + ". " + bi(project.imageAlt)}
          width={720}
          height={405}
          sizes="(min-width: 1024px) 40vw, 92vw"
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 border border-line bg-bg px-2 py-0.5 font-mono text-[0.6875rem] text-muted">
          {t("filter." + project.kategori)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{project.judul}</h3>
        <p className="mt-2 flex-1 text-sm text-muted">{bi(project.deskripsi)}</p>
        {project.demoNote ? (
          <p className="mt-3 border-l border-line-strong pl-3 font-mono text-xs text-dim">{bi(project.demoNote)}</p>
        ) : null}
        <ul className="mt-4 flex flex-wrap gap-1.5 font-mono text-[0.6875rem] text-muted">
          {project.tech.map((tech) => (
            <li key={tech} className="border border-line px-2 py-0.5">
              {tech}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-5 border-t border-line pt-2 font-mono text-sm">
          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className="link-u inline-flex min-h-[44px] items-center gap-1">
              {t("projects.demo")}
              <ArrowUpRight size={14} />
            </a>
          ) : null}
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="link-u inline-flex min-h-[44px] items-center gap-1">
            {t("projects.source")}
            <ArrowUpRight size={14} />
          </a>
          <span className="ml-auto text-xs text-dim">{project.commit.slice(0, 7)}</span>
        </div>
      </div>
    </li>
  );
}

export default function Projects() {
  const { t } = useI18n();
  const github = useGitHub();
  const [filter, setFilter] = useState<Filter>("all");
  const totalRepos = github.repositories.filter((r) => !r.fork).length;

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: projects.length, web: 0, mobile: 0, immersive: 0 };
    for (const p of projects) result[p.kategori]++;
    return result;
  }, []);

  const visible = projects.filter((p) => filter === "all" || p.kategori === filter);
  const featured = projects.slice(0, FEATURED).filter((p) => visible.includes(p));
  const rest = visible.filter((p) => !featured.includes(p));

  return (
    <section id="section-projects" aria-labelledby="projects" className="section">
      <div className="container-x">
        <SectionHeader
          num="01"
          file="projects.tsx"
          path="projects"
          id="projects"
          title={t("projects.title")}
          sub={t("projects.sub", { n: projects.length, total: totalRepos })}
        />
        <div
          role="group"
          aria-label={t("projects.filter")}
          className="mb-12 flex flex-wrap gap-x-6 gap-y-1 border-b border-line font-mono text-sm md:mb-16"
        >
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`relative min-h-[44px] pb-1 transition-colors ${
                filter === f ? "text-blue" : "text-muted hover:text-fg"
              }`}
            >
              {t(`filter.${f}`)} <span className="text-dim">({counts[f]})</span>
              <span
                aria-hidden="true"
                className={`absolute -bottom-px left-0 h-px bg-blue transition-all duration-300 ${
                  filter === f ? "w-full" : "w-0"
                }`}
              />
            </button>
          ))}
        </div>

        <div key={filter}>
          {featured.map((project, i) => (
            <ProjectRow
              key={project.slug}
              project={project}
              index={projects.indexOf(project)}
              flip={i % 2 === 1}
            />
          ))}
          {rest.length > 0 ? (
            <div className={featured.length ? "mt-6 border-t border-line pt-14 md:pt-20" : ""}>
              <Reveal>
                <p className="label mb-6">
                  {t("projects.more")} · {rest.length}
                </p>
                <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {rest.map((project) => (
                    <IndexCard key={project.slug} project={project} />
                  ))}
                </ul>
              </Reveal>
            </div>
          ) : null}
          {visible.length === 0 ? (
            <p className="font-mono text-sm text-dim">{t("projects.empty")}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
