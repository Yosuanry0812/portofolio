import Image from "next/image";
import type { Project } from "@/data/profile";

/**
 * Laptop gelap berbezel tebal dengan engsel dan alas, plus ponsel di depannya
 * bila tersedia tangkapan layar mobile. Cahaya aksen di belakang mengikuti warna situs.
 */
export default function DeviceSet({
  project,
  alt,
  priority = false,
}: {
  project: Project;
  alt: string;
  priority?: boolean;
}) {
  const accent = project.accent ?? "#58a6ff";
  const host = (() => {
    try {
      return new URL(project.demo || project.repo).host;
    } catch {
      return "";
    }
  })();

  return (
    <div className="relative mx-auto w-full max-w-[780px] overflow-x-clip px-[6%] pb-8 md:pb-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 blur-2xl"
        style={{ background: `radial-gradient(55% 45% at 50% 55%, ${accent}33, transparent 70%)` }}
      />

      {/* Laptop */}
      <div className="relative">
        <div
          className="relative rounded-t-[16px] border border-[#2b323c] bg-[#06080b] px-[10px] pb-[10px] pt-[14px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] transition-colors duration-200 group-hover:border-[color:var(--accent)]"
          style={{ "--accent": accent } as React.CSSProperties}
        >
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[5px] h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-[#1d242d]"
          />
          <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-bg">
            <Image
              src={project.image}
              alt={alt}
              width={1440}
              height={900}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, 92vw"
              priority={priority}
              className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.025]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 32%)",
              }}
            />
            {host ? (
              <span className="absolute bottom-2 left-2 hidden border border-line bg-bg px-2 py-0.5 font-mono text-[0.625rem] text-muted sm:block">
                {host}
              </span>
            ) : null}
          </div>
        </div>
        {/* Alas laptop */}
        <div
          aria-hidden="true"
          className="relative mx-auto -mt-px h-[13px] w-[112%] -translate-x-[5.4%] rounded-b-[18px] border border-t-0 border-[#2b323c]"
          style={{ background: "linear-gradient(#20262e, #0e1217)" }}
        >
          <span className="absolute left-1/2 top-0 h-[5px] w-[18%] -translate-x-1/2 rounded-b-[6px] bg-[#07090c]" />
        </div>
        <div
          aria-hidden="true"
          className="mx-auto h-4 w-[96%] -translate-y-1 rounded-[50%] bg-black/70 blur-xl"
        />
      </div>

      {/* Ponsel */}
      {project.imageMobile ? (
        <div className="device-float absolute -bottom-1 right-0 w-[22%] min-w-[84px]">
          <div className="rounded-[20px] border border-[#2b323c] bg-[#06080b] p-[4px] shadow-[0_24px_40px_-18px_rgba(0,0,0,0.95)] md:rounded-[26px] md:p-[5px]">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[16px] bg-bg md:rounded-[21px]">
              <Image
                src={project.imageMobile}
                alt=""
                width={390}
                height={844}
                sizes="170px"
                className="h-full w-full object-cover object-top"
              />
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-[5px] h-[9px] w-[32%] -translate-x-1/2 rounded-full bg-black"
              />
            </div>
          </div>
        </div>
      ) : null}

      {project.tour360 ? (
        <span className="absolute left-3 top-3 z-[2] inline-flex items-center gap-1.5 border border-line-strong bg-bg px-2.5 py-1 font-mono text-[0.6875rem] text-fg">
          <span aria-hidden="true" className="tour-dot h-1.5 w-1.5 rounded-full bg-green" />
          360° · live
        </span>
      ) : null}
    </div>
  );
}
