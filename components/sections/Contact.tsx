"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "email" | "message", string>>;

export default function Contact() {
  const { t, lang } = useI18n();
  const [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const rows = [
    { key: "email", value: profile.email, href: `mailto:${profile.email}`, copy: profile.email },
    {
      key: "whatsapp",
      value: `+${profile.whatsapp}`,
      href: `https://wa.me/${profile.whatsapp}`,
      copy: `+${profile.whatsapp}`,
    },
    {
      key: "github",
      value: `github.com/${profile.githubUsername}`,
      href: `https://github.com/${profile.githubUsername}`,
    },
    {
      key: "linkedin",
      value: "linkedin.com/in/yosuanry-simbolon",
      href: profile.socials.find((s) => s.nama === "LinkedIn")?.url ?? "#",
    },
  ];

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setCopyFailed(false);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    } catch {
      setCopyFailed(true);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const next: Errors = {};
    if (!name) next.name = t("contact.err.name");
    if (!emailPattern.test(email)) next.email = t("contact.err.email");
    if (!message) next.message = t("contact.err.message");
    setErrors(next);
    setReady(false);
    if (Object.keys(next).length) return;
    const text = `${lang === "id" ? "Halo, saya" : "Hello, I'm"} ${name}.\nEmail: ${email}\n\n${message}`;
    window.open(
      `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setReady(true);
  };

  const field =
    "mt-2 w-full border-0 border-b border-line-strong bg-transparent px-0 py-2 font-mono text-sm text-fg placeholder:text-dim focus:border-blue focus:outline-none focus:ring-0";

  return (
    <section id="section-contact" aria-labelledby="contact" className="section">
      <div className="container-x">
        <SectionHeader
          num="05"
          file="contact.sh"
          path="contact"
          id="contact"
          title={t("contact.title")}
        />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-5">
            <p className="max-w-[44ch] text-lg text-muted">{t("contact.intro")}</p>
            <ul className="mt-8 border-t border-line">
              {rows.map((row) => (
                <li
                  key={row.key}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 font-mono text-sm"
                >
                  <span className="w-full shrink-0 text-xs text-dim sm:w-20 sm:text-sm">{row.key}</span>
                  <span className="min-w-0 basis-full break-words text-fg sm:basis-0 sm:flex-1 sm:break-all">{row.value}</span>
                  <span className="-ml-2 flex items-center gap-1 sm:ml-0">
                    {row.copy ? (
                      <button
                        type="button"
                        onClick={() => copy(row.key, row.copy as string)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-muted transition-colors hover:text-fg"
                      >
                        {copied === row.key ? (
                          <Check size={14} className="text-green" />
                        ) : (
                          <Copy size={14} />
                        )}
                        {copied === row.key ? t("contact.copied") : t("contact.copy")}
                      </button>
                    ) : null}
                    <a
                      href={row.href}
                      target={row.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="link-u inline-flex min-h-[44px] items-center gap-1 px-2"
                    >
                      {t("contact.open")}
                      <ArrowUpRight size={14} />
                    </a>
                  </span>
                </li>
              ))}
            </ul>
            <p role="status" className="mt-3 min-h-[1.5rem] font-mono text-xs text-red">
              {copyFailed ? t("contact.copyFail") : ""}
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <form onSubmit={submit} noValidate className="panel p-6 md:p-8">
              <div className="space-y-7">
                {(
                  [
                    { id: "name", type: "text", auto: "name", max: 100 },
                    { id: "email", type: "email", auto: "email", max: 254 },
                  ] as const
                ).map((f) => (
                  <div key={f.id}>
                    <label htmlFor={`c-${f.id}`} className="font-mono text-sm text-green">
                      $ {t(`contact.${f.id}`)}
                    </label>
                    <input
                      id={`c-${f.id}`}
                      name={f.id}
                      type={f.type}
                      autoComplete={f.auto}
                      maxLength={f.max}
                      placeholder={t(f.id === "name" ? "contact.phName" : "contact.phEmail")}
                      aria-invalid={errors[f.id] ? true : undefined}
                      aria-describedby={errors[f.id] ? `c-${f.id}-err` : undefined}
                      className={field}
                    />
                    {errors[f.id] ? (
                      <p id={`c-${f.id}-err`} className="mt-1 font-mono text-xs text-red">
                        ✗ {errors[f.id]}
                      </p>
                    ) : null}
                  </div>
                ))}
                <div>
                  <label htmlFor="c-message" className="font-mono text-sm text-green">
                    $ {t("contact.message")}
                  </label>
                  <textarea
                    id="c-message"
                    name="message"
                    rows={4}
                    maxLength={2000}
                    placeholder={t("contact.phMessage")}
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={errors.message ? "c-message-err" : undefined}
                    className={`${field} resize-y`}
                  />
                  {errors.message ? (
                    <p id="c-message-err" className="mt-1 font-mono text-xs text-red">
                      ✗ {errors.message}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button type="submit" className="btn btn-primary">
                  {t("contact.send")} <span aria-hidden="true">↵</span>
                </button>
                <p role="status" className={`font-mono text-xs ${ready ? "text-green" : "text-dim"}`}>
                  {ready ? `✓ ${t("contact.ready")}` : t("contact.hint")}
                </p>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
