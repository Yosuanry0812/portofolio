"use client";

import { profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="relative z-[1] border-t border-line pb-16 pt-8 lg:pb-14">
      <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-xs text-dim">
        <p>
          © {new Date().getFullYear()} {profile.nama} · {t("footer.built")}
        </p>
        <p className="flex items-center gap-5">
          <a
            href="https://github.com/Yosuanry0812/portofolio"
            target="_blank"
            rel="noopener noreferrer"
            className="link-u inline-flex min-h-[44px] items-center"
          >
            {t("footer.source")} ↗
          </a>
          <a href="#top" className="link-u inline-flex min-h-[44px] items-center">
            {t("footer.top")} ↑
          </a>
        </p>
      </div>
    </footer>
  );
}
