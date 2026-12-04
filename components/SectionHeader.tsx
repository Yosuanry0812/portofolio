import type { ReactNode } from "react";

/** Judul section bergaya tab file editor: nomor, nama file, path, lalu H2. */
export default function SectionHeader({
  num,
  file,
  path,
  title,
  sub,
  id,
  right,
}: {
  num: string;
  file: string;
  path: string;
  title: string;
  sub?: string;
  id: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-12 md:mb-16">
      <div className="flex items-center gap-3 font-mono text-xs text-dim" aria-hidden="true">
        <span>{num}</span>
        <span className="border border-b-0 border-line bg-raised px-3 py-1.5 text-muted">
          {file} <span className="text-dim">×</span>
        </span>
        <span className="hidden sm:inline">~/yosuanry/{path}</span>
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id={id} className="h2">
            {title}
          </h2>
          {sub ? <p className="mt-3 font-mono text-sm text-dim">{sub}</p> : null}
        </div>
        {right}
      </div>
    </div>
  );
}
