import githubSnapshot from "./github-snapshot.json";

/** Teks dwibahasa. Semua string yang tampil ke pengunjung memakai bentuk ini. */
export type Bi = { id: string; en: string };

export const profile = {
  nama: "Yosuanry Simbolon",
  namaPanggilan: "Yosua",
  peran: "Full-Stack Developer",
  tagline:
    "Full-stack developer in Bali. Next.js, Laravel and React Native, from database to interface.",
  githubUsername: "Yosuanry0812",
  email: "yosuanry66@gmail.com",
  whatsapp: "6281268247843",
  location: "Bali, Indonesia",
  availability: "Full-time / Hybrid (Remote/Onsite)",
  workType: "Fullstack Developer (JavaScript/TypeScript ecosystem)",
  cvUrl: "/cv-yosuanry.pdf",
  // Ganti lewat NEXT_PUBLIC_SITE_URL saat memakai domain sendiri (metadata, OG, sitemap ikut berubah).
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://portofolio-yosuanry-simbolon.vercel.app"
  ).replace(/\/+$/, ""),
  foto: "/Yosua_foto.jpg",
  socials: [
    { nama: "GitHub", url: "https://github.com/Yosuanry0812" },
    {
      nama: "LinkedIn",
      url: "https://www.linkedin.com/in/yosuanry-simbolon-5540222a7/",
    },
    { nama: "WhatsApp", url: "https://wa.me/6281268247843" },
    { nama: "Email", url: "mailto:yosuanry66@gmail.com" },
  ],
};

export const about = {
  paragraphs: [
    {
      id: "Saya Yosua, developer full-stack di Bali. Kebanyakan proyek saya untuk usaha dan tempat lokal: perumahan, wisata, toko, dan situs budaya.",
      en: "I'm Yosua, a full-stack developer in Bali. Most of my projects are for local businesses and places: housing, tourism, shops and cultural sites.",
    },
    {
      id: "Saya mengerjakan frontend, backend, dan integrasi API untuk aplikasi web dan mobile. Sekarang saya mahasiswa semester 7 di INSTIKI dan staf paruh waktu di NDS Guestlist.",
      en: "I work on frontend, backend and API integrations for web and mobile apps. Right now I'm a 7th-semester student at INSTIKI and a part-time staff member at NDS Guestlist.",
    },
  ] satisfies Bi[],
  info: [
    { key: "lokasi", value: { id: "Bali, Indonesia", en: "Bali, Indonesia" } },
    {
      key: "terbuka",
      value: {
        id: "Full-time / hybrid (remote atau onsite)",
        en: "Full-time / hybrid (remote or onsite)",
      },
    },
    {
      key: "fokus",
      value: {
        id: "Next.js, Laravel, React Native",
        en: "Next.js, Laravel, React Native",
      },
    },
    {
      key: "sekarang",
      value: {
        id: "tur virtual 360° untuk situs budaya di Gianyar",
        en: "360° virtual tours for cultural sites in Gianyar",
      },
    },
    {
      key: "bahasa",
      value: { id: "Indonesia, Inggris", en: "Indonesian, English" },
    },
  ] satisfies { key: string; value: Bi }[],
};

export const skills = [
  {
    grup: "languages",
    items: ["TypeScript", "JavaScript", "PHP", "Python", "Kotlin", "Java"],
  },
  {
    grup: "frameworks",
    items: [
      "Next.js",
      "React",
      "Vue.js",
      "Laravel",
      "Node.js",
      "React Native",
      "Expo",
    ],
  },
  {
    grup: "data",
    items: ["PostgreSQL", "MySQL", "Supabase"],
  },
  {
    grup: "immersive",
    items: ["three.js", "Pano2VR", "3DVista"],
  },
  {
    grup: "tooling",
    items: ["Docker", "Cloudflare", "Vercel", "Git"],
  },
];

export type ProjectCategory = "web" | "mobile" | "immersive";

export interface Project {
  slug: string;
  judul: string;
  deskripsi: Bi;
  /** Baris `+` pada blok diff: hal yang benar-benar ada di README/kode. */
  highlights?: Bi[];
  /** Baris `-` pada blok diff: hal yang belum selesai, jujur. */
  pending?: Bi;
  tech: string[];
  kategori: ProjectCategory;
  tahun: number;
  role: Bi;
  demo: string;
  /** Catatan akses demo untuk pengunjung (login, belum di-hosting, dsb.). */
  demoNote?: Bi;
  repo: string;
  /** SHA commit saat screenshot diambil. */
  commit: string;
  image: string;
  /** Tangkapan layar tampilan ponsel (opsional), ditampilkan di samping laptop. */
  imageMobile?: string;
  /** Warna aksen cahaya di belakang perangkat. */
  accent?: string;
  /** Tur 360° yang sudah online. */
  tour360?: boolean;
  imageAlt: Bi;
}

const repoUrl = (name: string) => `https://github.com/Yosuanry0812/${name}`;

export const projects: Project[] = [
  {
    slug: "pura-pusering-jagat",
    judul: "Pura Pusering Jagat Pejeng",
    deskripsi: {
      id: "Situs dokumentasi budaya Pura Pusering Jagat di Pejeng, Gianyar: sejarah, galeri, dan tur virtual 360° yang bisa dibuka dari browser.",
      en: "A cultural documentation site for Pura Pusering Jagat in Pejeng, Gianyar: history, gallery, and a 360° virtual tour that runs in the browser.",
    },
    highlights: [
      {
        id: "galeri dibaca langsung dari folder foto dan video, tanpa database",
        en: "gallery reads straight from photo and video folders, no database",
      },
      {
        id: "tur 360° lewat Pano2VR, dibuka di tab baru atau viewer halaman",
        en: "360° tour via Pano2VR, opened in a new tab or the in-page viewer",
      },
      {
        id: "konten tetap tampil saat CMS belum terhubung",
        en: "content still renders when the CMS isn't connected",
      },
    ],
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Pano2VR"],
    kategori: "immersive",
    tahun: 2026,
    role: { id: "full-stack", en: "full-stack" },
    demo: "https://pura-pusering-jagat-pejeng-vt.vercel.app",
    repo: repoUrl("PURA-PUSERING-JAGAT-PEJENG-VT"),
    commit: "2eed48b6e50cb1cc0030fd7f181b272802c1c046",
    image: "/projects/pura-pusering-2eed48b6.webp",
    imageMobile: "/projects/pura-pusering-m-2eed48b6.webp",
    accent: "#e3b94f",
    tour360: true,
    imageAlt: {
      id: "Beranda situs Pura Pusering Jagat Pejeng dengan foto gerbang pura",
      en: "Pura Pusering Jagat Pejeng homepage with a photo of the temple gate",
    },
  },
  {
    slug: "gunung-kawi",
    judul: "Gunung Kawi Virtual Tour",
    deskripsi: {
      id: "Situs informasi dan tur virtual candi tebing Gunung Kawi, Tampaksiring. Sejarah Bali Kuno dulu, lalu jelajah lembah Sungai Pakerisan secara daring.",
      en: "An information site and virtual tour of the Gunung Kawi rock-cut temples in Tampaksiring. Old Balinese history first, then the Pakerisan river valley online.",
    },
    highlights: [
      {
        id: "dua bahasa (ID/EN), galeri dengan navigasi keyboard",
        en: "two languages (ID/EN), gallery with keyboard navigation",
      },
      {
        id: "peta Google Maps dimuat saat mendekati layar",
        en: "Google Maps loads when it nears the viewport",
      },
    ],
    pending: {
      id: "panorama 360° menunggu ekspor 3DVista asli",
      en: "360° panoramas wait for the real 3DVista export",
    },
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "3DVista"],
    kategori: "immersive",
    tahun: 2026,
    role: { id: "web developer", en: "web developer" },
    demo: "https://gunung-kawi-vt.vercel.app",
    repo: repoUrl("gunung-kawi-vt"),
    commit: "bcfb132d06f3c30ae12c116340beee4c4032d013",
    image: "/projects/gunung-kawi-bcfb132d.webp",
    imageMobile: "/projects/gunung-kawi-m-bcfb132d.webp",
    accent: "#7fbf5a",
    tour360: true,
    imageAlt: {
      id: "Beranda situs Gunung Kawi dengan foto candi tebing",
      en: "Gunung Kawi homepage with a photo of the rock-cut temples",
    },
  },
  {
    slug: "bangkiang-jaran",
    judul: "Bangkiang Jaran Web",
    deskripsi: {
      id: "Situs wisata dan pemesanan tiket Air Terjun Bangkiang Jaran, Desa Bakbakan, Gianyar. Dua jenis akun: wisatawan untuk memesan, pengelola untuk mengatur tiket dan konten.",
      en: "A tourism and ticketing site for Bangkiang Jaran Waterfall in Bakbakan, Gianyar. Two account types: tourists to book, managers to run tickets and content.",
    },
    highlights: [
      {
        id: "pemesanan, pembayaran, dan e-tiket PDF",
        en: "booking, payment and PDF e-tickets",
      },
      {
        id: "pengelola bisa mengunggah dan memfilter foto galeri sejarah",
        en: "managers can upload and filter history gallery photos",
      },
    ],
    tech: ["Laravel", "Blade", "PHP", "MySQL"],
    kategori: "web",
    tahun: 2026,
    role: { id: "full-stack", en: "full-stack" },
    demo: "",
    demoNote: {
      id: "belum di-hosting (butuh PHP + MySQL). Panduan fitur lengkap ada di README repo.",
      en: "not hosted yet (needs PHP + MySQL). A full feature guide is in the repo README.",
    },
    repo: repoUrl("bangkiang-jaran-web"),
    commit: "8ac86cea9883dba2fd24c914d29a08a6d038a131",
    image: "/projects/bangkiang-jaran-8ac86cea.webp",
    imageAlt: {
      id: "Beranda Bangkiang Jaran dengan video hutan Bakbakan dan judul Di sini, waktu mengalir pelan",
      en: "Bangkiang Jaran homepage with a Bakbakan forest video behind the headline Di sini, waktu mengalir pelan",
    },
  },
  {
    slug: "nr-nice-refill",
    judul: "NR Nice Refill Parfum",
    deskripsi: {
      id: "Situs promosi toko parfum refill di Denpasar dengan botol parfum 3D interaktif, katalog aroma, dan tanya produk langsung lewat WhatsApp.",
      en: "Promo site for a refill perfume shop in Denpasar: an interactive 3D perfume bottle, a scent catalog, and per-product questions straight to WhatsApp.",
    },
    highlights: [
      {
        id: "botol 3D WebGL (three.js) dengan fallback foto jika WebGL mati",
        en: "WebGL perfume bottle (three.js) with a photo fallback when WebGL is off",
      },
      {
        id: "filter aroma dan tombol WhatsApp berisi nama parfum",
        en: "scent filter and a WhatsApp button that carries the perfume name",
      },
    ],
    pending: {
      id: "katalog, harga, dan foto masih contoh sampai data resmi toko tersedia",
      en: "catalog, prices and photos are samples until the shop's official data arrives",
    },
    tech: ["HTML", "CSS", "JavaScript", "three.js"],
    kategori: "immersive",
    tahun: 2026,
    role: { id: "front-end developer", en: "front-end developer" },
    demo: "",
    demoNote: {
      id: "belum di-hosting. Situs statis, jalankan lokal dengan node server.mjs (langkah di README).",
      en: "not hosted yet. Static site, run it locally with node server.mjs (steps in the README).",
    },
    repo: repoUrl("nr-nice-refill-parfum"),
    commit: "1a3848ef4db8e57d88ce7460e33bf4faf2e663bf",
    image: "/projects/nr-nice-refill-1a3848ef.webp",
    imageAlt: {
      id: "Beranda NR Nice Refill dengan botol parfum 3D berlabel Senja",
      en: "NR Nice Refill homepage with a 3D perfume bottle labelled Senja",
    },
  },
  {
    slug: "pondok-daun-finance",
    judul: "Pondok Daun Finance",
    deskripsi: {
      id: "Aplikasi keuangan internal Pondok Daun: arus kas, pemasukan, pengeluaran, dan laporan dalam satu tempat.",
      en: "Internal finance app for Pondok Daun: cash flow, income, expenses and reports in one place.",
    },
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    kategori: "web",
    tahun: 2026,
    role: { id: "web developer", en: "web developer" },
    demo: "https://keuangan-pondok-daun.vercel.app",
    demoNote: {
      id: "demo membuka halaman login (aplikasi internal); isi aplikasi hanya terlihat setelah masuk.",
      en: "the demo opens a login page (internal app); the content is visible only after signing in.",
    },
    repo: repoUrl("Keuangan_Pondok_Daun"),
    commit: "1ff6ea174171f358f66d47b4c109b83629981c70",
    image: "/projects/finance-1ff6ea17.webp",
    imageAlt: {
      id: "Halaman masuk aplikasi keuangan Pondok Daun",
      en: "Login page of the Pondok Daun finance app",
    },
  },
  {
    slug: "site-plan",
    judul: "Site Plan Website",
    deskripsi: {
      id: "Aplikasi web interaktif untuk melihat dan merencanakan tata letak lahan.",
      en: "Interactive web app for viewing and planning land layouts.",
    },
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    kategori: "web",
    tahun: 2026,
    role: { id: "web developer", en: "web developer" },
    demo: "https://site-plan-website.vercel.app",
    repo: repoUrl("site-plan-website"),
    commit: "387591d7bc88ed4dd3d781d2256ccffe32d5802c",
    image: "/projects/site-plan-387591d7.webp",
    imageAlt: {
      id: "Peta site plan interaktif",
      en: "Interactive site plan map",
    },
  },
  {
    slug: "credit-progress",
    judul: "Credit Agreement Progress",
    deskripsi: {
      id: "Pelacak pengajuan akad kredit dari awal sampai akhir: status, dokumen, dan progres terlihat sekilas.",
      en: "End-to-end tracker for credit agreement applications: status, documents and progress at a glance.",
    },
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    kategori: "web",
    tahun: 2026,
    role: { id: "web developer", en: "web developer" },
    demo: "",
    demoNote: {
      id: "memakai login dan belum ada demo publik. Kode lengkap ada di repo.",
      en: "uses a login and has no public demo yet. Full code is in the repo.",
    },
    repo: repoUrl("progress-akad-kredit-web"),
    commit: "5b8e5ccf21585bd19facf751facd60d128d5fb34",
    image: "/projects/credit-progress-5b8e5ccf.webp",
    imageAlt: {
      id: "Halaman masuk pelacak akad kredit",
      en: "Login page of the credit agreement tracker",
    },
  },
  {
    slug: "batik-mobile",
    judul: "Batik Mobile",
    deskripsi: {
      id: "Aplikasi iCareBatik untuk menjelajahi motif batik, asal-usulnya, dan mengenali motif dari foto.",
      en: "iCareBatik app for exploring batik motifs, their origins, and identifying a motif from a photo.",
    },
    tech: ["React Native", "Expo", "TypeScript"],
    kategori: "mobile",
    tahun: 2026,
    role: { id: "mobile developer", en: "mobile developer" },
    demo: "",
    demoNote: {
      id: "aplikasi mobile, belum ada demo online. Kode dan tangkapan layar ada di repo.",
      en: "a mobile app with no online demo yet. Code and screenshots are in the repo.",
    },
    repo: repoUrl("batik-mobile-js"),
    commit: "5e4c555518a32ea7d6bbfdff09f9cd43e9276ff6",
    image: "/projects/batik-mobile-5e4c5555.webp",
    imageAlt: {
      id: "Layar aplikasi iCareBatik",
      en: "iCareBatik app screen",
    },
  },
];

// Statistik diambil dari snapshot GitHub (diperbarui lewat /api/github).
const ownRepos = githubSnapshot.repositories.filter((r) => !r.fork);
const languageCount = ownRepos.reduce<Record<string, number>>((acc, r) => {
  if (r.language) acc[r.language] = (acc[r.language] ?? 0) + 1;
  return acc;
}, {});

export const stats = {
  repos: ownRepos.length,
  contributions: githubSnapshot.totalContributions,
  projects: projects.length,
  topLanguage:
    Object.entries(languageCount).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "TypeScript",
  lastPush: ownRepos
    .map((r) => r.updatedAt)
    .sort()
    .at(-1) as string,
};

export interface Experience {
  periode: Bi;
  posisi: Bi;
  tempat: string;
  deskripsi: Bi;
  terbaru?: boolean;
}

export const experience: Experience[] = [
  {
    periode: { id: "Mei 2026 — sekarang", en: "May 2026 — present" },
    posisi: { id: "Staf paruh waktu", en: "Part-time staff" },
    tempat: "NDS Guestlist",
    deskripsi: {
      id: "Lanjut sebagai anggota tim paruh waktu setelah magang selesai.",
      en: "Stayed on as a part-time team member after the internship.",
    },
    terbaru: true,
  },
  {
    periode: { id: "Feb 2026 — Mei 2026", en: "Feb 2026 — May 2026" },
    posisi: { id: "Magang", en: "Intern" },
    tempat: "NDS Guestlist",
    deskripsi: {
      id: "Magang 4 bulan, belajar langsung di lingkungan kerja profesional.",
      en: "A 4-month internship, learning in a real working environment.",
    },
  },
  {
    periode: { id: "2025 — 2026", en: "2025 — 2026" },
    posisi: { id: "Ketua", en: "Chairman" },
    tempat: "FPK-KEMAHKRIS",
    deskripsi: {
      id: "Memimpin organisasi, menentukan arah, dan menjaga operasional tetap berjalan.",
      en: "Led the organization, set its direction and kept operations running.",
    },
  },
  {
    periode: { id: "2024 — 2025", en: "2024 — 2025" },
    posisi: { id: "Wakil ketua", en: "Vice chairman" },
    tempat: "FPK-KEMAHKRIS",
    deskripsi: {
      id: "Bekerja bersama ketua untuk memimpin dan mengoordinasikan semua divisi.",
      en: "Worked with the chairman to lead and coordinate every division.",
    },
  },
  {
    periode: { id: "2023 — 2024", en: "2023 — 2024" },
    posisi: { id: "Ketua Divisi PSDM", en: "Head of PSDM Division" },
    tempat: "FPK-KEMAHKRIS",
    deskripsi: {
      id: "Pengurus inti yang memimpin pengembangan sumber daya manusia organisasi.",
      en: "Core board member leading human resource development.",
    },
  },
  {
    periode: { id: "Okt 2023 — sekarang", en: "Oct 2023 — present" },
    posisi: { id: "Mahasiswa (semester 7)", en: "Student (7th semester)" },
    tempat: "INSTIKI",
    deskripsi: {
      id: "Kuliah sambil membangun kemampuan teknis dan organisasi.",
      en: "Studying while building technical and organizational skills.",
    },
  },
];
