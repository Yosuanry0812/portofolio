import Image from "next/image";
import type { Project } from "@/data/profile";

/** Bezel ponsel gelap sederhana untuk screenshot aplikasi mobile. */
export default function PhoneWindow({ project, alt }: { project: Project; alt: string }) {
  return (
    <div className="relative mx-auto w-[min(260px,70%)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-[30px] border border-line bg-raised transition-transform duration-300 group-hover:translate-x-5 group-hover:translate-y-5"
      />
      <div className="relative overflow-hidden rounded-[30px] border border-line-strong bg-hover p-2 transition-colors group-hover:border-blue">
        <div className="relative aspect-[393/852] overflow-hidden rounded-[22px] bg-bg">
          <Image
            src={project.image}
            alt={alt}
            width={393}
            height={852}
            sizes="260px"
            className="h-full w-full object-cover object-top"
          />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-black"
          />
        </div>
      </div>
    </div>
  );
}
