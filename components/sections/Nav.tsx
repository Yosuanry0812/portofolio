"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  setMotionEnabled,
  useMotionPreference,
} from "@/lib/use-motion-preference";

const sections = ["projects", "about", "stack", "log", "contact"] as const;

export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "id" ? "en" : "id")}
      aria-label={t("nav.lang")}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 font-mono text-xs ${className}`}
    >
      <span className={lang === "id" ? "text-fg" : "text-dim"}>ID</span>
      <span className="text-dim">|</span>
      <span className={lang === "en" ? "text-fg" : "text-dim"}>EN</span>
    </button>
  );
}

export default function Nav() {
  const { t } = useI18n();
  const motionOff = useMotionPreference();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const id of sections) {
      const el = document.getElementById(`section-${id}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = [
        menuButton.current,
        ...Array.from(
          panel.current?.querySelectorAll<HTMLElement>("a,button") ?? [],
        ),
      ].filter(Boolean) as HTMLElement[];
      const index = nodes.indexOf(document.activeElement as HTMLElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        nodes.at(-1)?.focus();
      } else if (!event.shiftKey && index === nodes.length - 1) {
        event.preventDefault();
        nodes[0]?.focus();
      }
    };
    const desktop = matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-bg transition-colors ${
        scrolled || open ? "border-line" : "border-transparent"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <a
          href="#top"
          className="flex min-h-[44px] items-center font-mono text-sm text-fg"
          aria-label="Yosuanry Simbolon"
        >
          <span className="text-green">yosuanry</span>
          <span className="text-dim">@</span>
          <span className="text-blue">bali</span>
          <span className="text-dim">:~$</span>
          <span className="cursor" aria-hidden="true" />
        </a>

        <nav
          aria-label={t("nav.primary")}
          className="hidden items-center gap-7 font-mono text-[0.8125rem] lg:flex"
        >
          {sections.map((id, i) => (
            <a
              key={id}
              href={`#section-${id}`}
              aria-current={active === `section-${id}` ? "true" : undefined}
              className={`group relative flex min-h-[44px] items-center gap-1.5 transition-colors ${
                active === `section-${id}` ? "text-blue" : "text-muted hover:text-fg"
              }`}
            >
              <span className="text-[0.6875rem] text-dim">0{i + 1}</span>
              {t(`nav.${id}`)}
              <span
                aria-hidden="true"
                className={`absolute bottom-2 left-0 h-px bg-blue transition-all duration-300 ${
                  active === `section-${id}` ? "w-full" : "w-0"
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <LangToggle className="hidden text-muted sm:inline-flex" />
          <div className="hidden sm:block">
            <a href="#section-contact" className="btn btn-primary whitespace-nowrap">
              {t("nav.cta")}
            </a>
          </div>
          <button
            ref={menuButton}
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-fg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("nav.close") : t("nav.menu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          ref={panel}
          className="fixed inset-x-0 bottom-0 top-16 z-30 overflow-y-auto bg-bg lg:hidden"
        >
          <nav aria-label={t("nav.primary")} className="container-x flex flex-col py-6">
            {sections.map((id, i) => (
              <a
                key={id}
                href={`#section-${id}`}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 border-b border-line py-5 font-mono text-xl text-fg"
              >
                <span className="text-xs text-dim">0{i + 1}</span>
                {t(`nav.${id}`)}
              </a>
            ))}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#section-contact"
                onClick={() => setOpen(false)}
                className="btn btn-primary"
              >
                {t("nav.cta")}
              </a>
              <LangToggle className="btn" />
              <button
                type="button"
                className="btn"
                aria-pressed={!motionOff}
                onClick={() => setMotionEnabled(motionOff)}
              >
                {t("status.motion")}: {motionOff ? t("status.off") : t("status.on")}
              </button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
