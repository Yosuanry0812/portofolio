"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "id" | "en";
type Dict = Record<string, string>;

const dict: Record<Lang, Dict> = {
  en: {
    "skip": "Skip to main content",
    "nav.projects": "projects",
    "nav.about": "about",
    "nav.stack": "stack",
    "nav.log": "log",
    "nav.contact": "contact",
    "nav.cta": "Get in touch",
    "nav.menu": "Menu",
    "nav.close": "Close menu",
    "nav.primary": "Primary",
    "nav.lang": "Switch language",

    "hero.label": "// full-stack developer · bali, indonesia",
    "hero.l1": "I build websites",
    "hero.l2": "for {{real}} places.",
    "hero.l2.word": "real",
    "hero.p":
      "360° virtual tours for temples, ticketing for a waterfall, a perfume shop with a 3D bottle and an internal finance app. I work on everything from the database to the interface.",
    "hero.cta.projects": "See projects",
    "hero.cta.cv": "Download CV",
    "hero.cta.contact": "Hire me",
    "hero.cta.github": "github",
    "hero.avail": "Open to full-time / hybrid roles · Bali",
    "hero.term": "Optional: poke around my portfolio like a terminal. Tap a command below, or type help.",
    "hero.load3d": "Play 3D",
    "hero.fig.lite": "fig.1 — static preview to keep this page fast. Tap Play 3D to load the animation.",
    "hero.fig": "fig.1 — it types, it breaks, it gets fixed. On loop. Drag to rotate.",
    "hero.fig.sr":
      "3D laptop that keeps typing code: it hits an error, fixes it, and the build passes, on a loop.",
    "meta.repos": "public repos",
    "meta.contrib": "contributions / 12 mo",
    "meta.projects": "projects shown",
    "meta.lang": "top language",

    "projects.title": "Selected work",
    "projects.sub": "// {{n}} of {{total}} public repos. The rest are practice and experiments.",
    "projects.filter": "Filter projects",
    "filter.all": "all",
    "filter.web": "web",
    "filter.mobile": "mobile",
    "filter.immersive": "360° / 3D",
    "projects.stack": "stack",
    "projects.role": "role",
    "projects.status": "status",
    "projects.commit": "commit",
    "projects.demo": "demo",
    "projects.source": "source",
    "projects.live": "live",
    "projects.sourceOnly": "source only",
    "projects.note": "note",
    "projects.more": "More projects",
    "projects.empty": "// nothing in this filter yet",
    "projects.openLive": "Open live site",

    "about.title": "About",
    "about.file": "README.md",
    "about.photoAlt": "Photo of Yosuanry Simbolon",
    "about.cv": "Download CV",

    "stack.title": "Stack",
    "stack.sub": "// what I actually use, grouped like a manifest",
    "stack.langs": "Languages across public repos",
    "stack.source": "source: GitHub API, {{date}}",

    "log.title": "Log",
    "log.sub": "// work, study and organizations, newest first",
    "log.activity": "fig.2 — contributions per day",
    "log.profile": "Open GitHub profile",
    "activity.total": "{{count}} contributions in the last year",
    "activity.less": "Less",
    "activity.more": "More",

    "contact.title": "Contact",
    "contact.intro":
      "Got a project or a job opening? Send a message through this form, or write to me directly.",
    "contact.name": "name",
    "contact.email": "email",
    "contact.message": "message",
    "contact.phName": "your name",
    "contact.phEmail": "you@email.com",
    "contact.phMessage": "what do you need?",
    "contact.send": "send via whatsapp",
    "contact.ready": "WhatsApp opened. Press send there.",
    "contact.hint": "The message is prepared in WhatsApp for you to send.",
    "contact.err.name": "enter your name",
    "contact.err.email": "email looks invalid",
    "contact.err.message": "write a short message",
    "contact.copy": "copy",
    "contact.copied": "copied",
    "contact.open": "open",
    "contact.copyFail": "Could not copy. Select the text manually.",

    "footer.built": "built with Next.js and three.js",
    "footer.source": "source",
    "footer.top": "back to top",

    "status.online": "online",
    "status.repos": "{{n}} repos",
    "status.push": "last push {{when}}",
    "status.motion": "motion",
    "status.on": "on",
    "status.off": "off",
    "time.today": "today",
    "time.days": "{{n}}d ago",


    "fallback.canvas": "3D view unavailable. Showing a flat laptop instead.",
    "fallback.slow": "This device renders 3D slowly, so a flat laptop is shown to keep the page smooth.",
    "project.window.alt": "Screenshot of {{name}}",
  },
  id: {
    "skip": "Lewati ke konten utama",
    "nav.projects": "proyek",
    "nav.about": "tentang",
    "nav.stack": "stack",
    "nav.log": "log",
    "nav.contact": "kontak",
    "nav.cta": "Hubungi saya",
    "nav.menu": "Menu",
    "nav.close": "Tutup menu",
    "nav.primary": "Utama",
    "nav.lang": "Ganti bahasa",

    "hero.label": "// full-stack developer · bali, indonesia",
    "hero.l1": "Saya membuat web",
    "hero.l2": "untuk tempat {{real}}.",
    "hero.l2.word": "nyata",
    "hero.p":
      "Tur virtual 360° untuk pura dan candi, tiket untuk air terjun, toko parfum dengan botol 3D, dan aplikasi keuangan internal. Saya mengerjakan dari database sampai tampilan.",
    "hero.cta.projects": "Lihat proyek",
    "hero.cta.cv": "Unduh CV",
    "hero.cta.contact": "Rekrut saya",
    "hero.cta.github": "github",
    "hero.avail": "Terbuka untuk full-time / hybrid · Bali",
    "hero.term": "Opsional: jelajahi portofolio ini lewat terminal. Ketuk perintah di bawah, atau ketik help.",
    "hero.load3d": "Putar 3D",
    "hero.fig.lite": "fig.1 — pratinjau statis supaya halaman tetap cepat. Ketuk Putar 3D untuk memuat animasinya.",
    "hero.fig": "fig.1 — mengetik, error, lalu diperbaiki. Terus berulang. Geser untuk memutar.",
    "hero.fig.sr":
      "Laptop 3D yang terus mengetik kode: muncul error, diperbaiki, lalu build lulus, berulang.",
    "meta.repos": "repo publik",
    "meta.contrib": "kontribusi / 12 bln",
    "meta.projects": "proyek ditampilkan",
    "meta.lang": "bahasa utama",

    "projects.title": "Proyek terpilih",
    "projects.sub": "// {{n}} dari {{total}} repo publik. Sisanya latihan dan eksperimen.",
    "projects.filter": "Saring proyek",
    "filter.all": "semua",
    "filter.web": "web",
    "filter.mobile": "mobile",
    "filter.immersive": "360° / 3D",
    "projects.stack": "stack",
    "projects.role": "peran",
    "projects.status": "status",
    "projects.commit": "commit",
    "projects.demo": "demo",
    "projects.source": "source",
    "projects.live": "live",
    "projects.sourceOnly": "source saja",
    "projects.note": "catatan",
    "projects.more": "Proyek lainnya",
    "projects.empty": "// belum ada di filter ini",
    "projects.openLive": "Buka situs live",

    "about.title": "Tentang",
    "about.file": "README.md",
    "about.photoAlt": "Foto Yosuanry Simbolon",
    "about.cv": "Unduh CV",

    "stack.title": "Stack",
    "stack.sub": "// yang benar-benar saya pakai, dikelompokkan seperti manifest",
    "stack.langs": "Bahasa di repo publik",
    "stack.source": "sumber: GitHub API, {{date}}",

    "log.title": "Log",
    "log.sub": "// kerja, kuliah, dan organisasi, terbaru di atas",
    "log.activity": "fig.2 — kontribusi per hari",
    "log.profile": "Buka profil GitHub",
    "activity.total": "{{count}} kontribusi dalam setahun terakhir",
    "activity.less": "Sedikit",
    "activity.more": "Banyak",

    "contact.title": "Kontak",
    "contact.intro":
      "Punya proyek atau lowongan? Kirim pesan lewat form ini, atau langsung ke email.",
    "contact.name": "nama",
    "contact.email": "email",
    "contact.message": "pesan",
    "contact.phName": "nama kamu",
    "contact.phEmail": "kamu@email.com",
    "contact.phMessage": "apa yang kamu butuhkan?",
    "contact.send": "kirim lewat whatsapp",
    "contact.ready": "WhatsApp terbuka. Tinggal tekan kirim di sana.",
    "contact.hint": "Pesan disiapkan di WhatsApp, kamu yang menekan kirim.",
    "contact.err.name": "isi nama kamu",
    "contact.err.email": "email tidak valid",
    "contact.err.message": "tulis pesan singkat",
    "contact.copy": "salin",
    "contact.copied": "tersalin",
    "contact.open": "buka",
    "contact.copyFail": "Gagal menyalin. Pilih teksnya secara manual.",

    "footer.built": "dibangun dengan Next.js dan three.js",
    "footer.source": "source",
    "footer.top": "kembali ke atas",

    "status.online": "online",
    "status.repos": "{{n}} repo",
    "status.push": "push terakhir {{when}}",
    "status.motion": "animasi",
    "status.on": "on",
    "status.off": "off",
    "time.today": "hari ini",
    "time.days": "{{n}} hari lalu",


    "fallback.canvas": "Tampilan 3D tidak tersedia. Menampilkan laptop datar.",
    "fallback.slow": "Perangkat ini lambat merender 3D, jadi laptop datar yang ditampilkan agar halaman tetap lancar.",
    "project.window.alt": "Tangkapan layar {{name}}",
  },
};

type Params = Record<string, string | number>;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, params?: Params) => string;
  /** Pilih teks sesuai bahasa dari objek `{ id, en }`. */
  bi: (value: { id: string; en: string }) => string;
};

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "id" || saved === "en") {
        setLangState(saved);
        return;
      }
    } catch {
      /* storage may be blocked */
    }
    if (navigator.language.toLowerCase().startsWith("id")) setLangState("id");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("lang", lang);
    } catch {
      /* storage may be blocked */
    }
  }, [lang]);

  const t = useCallback(
    (key: string, params?: Params) => {
      let text = dict[lang][key] ?? dict.en[key] ?? key;
      if (params)
        for (const [name, value] of Object.entries(params))
          text = text.replaceAll(`{{${name}}}`, String(value));
      return text;
    },
    [lang],
  );
  const bi = useCallback((value: { id: string; en: string }) => value[lang], [lang]);

  const value = useMemo(
    () => ({ lang, setLang: setLangState, t, bi }),
    [lang, t, bi],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be inside I18nProvider");
  return ctx;
}
