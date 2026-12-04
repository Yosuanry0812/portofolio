import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { profile } from "@/data/profile";
import { I18nProvider } from "@/lib/i18n";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const title = `${profile.nama} — Full-Stack Developer, Bali`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: title, template: `%s — ${profile.nama}` },
  description: profile.tagline,
  keywords: [
    "portfolio",
    "full-stack developer",
    "Bali",
    "Next.js",
    "Laravel",
    "React Native",
    "three.js",
    profile.githubUsername,
  ],
  authors: [{ name: profile.nama }],
  icons: { icon: profile.foto, apple: profile.foto },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: profile.siteUrl,
    siteName: profile.nama,
    title,
    description: profile.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: profile.tagline,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0c10",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.nama,
  jobTitle: profile.peran,
  url: profile.siteUrl,
  address: { "@type": "PostalAddress", addressRegion: "Bali", addressCountry: "ID" },
  sameAs: profile.socials
    .map((s) => s.url)
    .filter((url) => url.startsWith("https://") && !url.includes("wa.me")),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-motion="on"
      className={`${geist.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var off=localStorage.getItem('portfolio-motion-v1')==='off';document.documentElement.dataset.motion=off?'off':'on';if(!off&&!sessionStorage.getItem('portfolio-boot-v1'))document.documentElement.dataset.boot='1'}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}#boot{display:none!important}`}</style>
        </noscript>
        <I18nProvider>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
