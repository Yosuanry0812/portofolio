"use client";

import { ActivityCalendar, type ThemeInput } from "react-activity-calendar";
import { useGitHub } from "@/lib/github-client";
import { useI18n } from "@/lib/i18n";

const calendarTheme = {
  light: ["#12161c", "#16351f", "#1d6130", "#2a9040", "#3fb950"],
  dark: ["#12161c", "#16351f", "#1d6130", "#2a9040", "#3fb950"],
} satisfies ThemeInput;

const months = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export default function GitHubActivity() {
  const { t, lang } = useI18n();
  const data = useGitHub();
  return (
    <div className="panel overflow-x-auto p-5 md:p-6">
      <ActivityCalendar
        data={data.contributions}
        theme={calendarTheme}
        colorScheme="dark"
        blockSize={13}
        blockMargin={4}
        blockRadius={2}
        fontSize={12}
        maxLevel={4}
        labels={{
          totalCount: t("activity.total"),
          legend: { less: t("activity.less"), more: t("activity.more") },
          months: months[lang],
        }}
      />
    </div>
  );
}
