"use client";

import { useI18n } from "@/lib/i18n";

export default function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded focus:bg-blue focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:font-semibold focus:text-[#06101c]"
    >
      {t("skip")}
    </a>
  );
}
