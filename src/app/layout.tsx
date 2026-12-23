import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/fiqtor/site";
import { AppProviders } from "@/components/sites/fiqtor/providers";
import { RevealObserver } from "@/components/sites/fiqtor/common";
import { Loader } from "@/components/sites/fiqtor/loader";
import { CursorFX, Footer, Nav } from "@/components/sites/fiqtor/chrome";
import { CatalogModal } from "@/components/sites/fiqtor/catalog";
import { ChatWidget } from "@/components/sites/fiqtor/chat";

const TITLE = `${site.name} | ${site.role}`;
const DESCRIPTION = `${site.name} is an Informatics student at UNISNU Jepara, Indonesia, exploring software engineering, AI-powered agents, intelligent automation, data engineering, and technology-driven visual experiences.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://amirulfatih.example.com"),
  title: { default: TITLE, template: `%s | ${site.name}` },
  description: DESCRIPTION,
  applicationName: site.name,
  authors: [{ name: site.name }],
  keywords: [
    site.name,
    `${site.name} portfolio`,
    "Amirul Fatih",
    "informatics student Indonesia",
    "AI and software enthusiast",
    "UNISNU Jepara",
    "portfolio placeholder",
  ],
  icons: { icon: "/icon.webp", apple: "/img/icons/apple-touch-icon.png" },
  openGraph: {
    type: "profile",
    siteName: site.name,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${site.name} | ${site.role} — Jepara, Indonesia` }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

const BOOT_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('js');try{var t=localStorage.getItem('portfolio.theme')==='light'?'light':'dark';r.setAttribute('data-theme',t);r.style.colorScheme=t;var l=new URLSearchParams(location.search).get('lang');var s=localStorage.getItem('portfolio.lang');var g=(l==='en'||l==='id'||l==='zh')?l:(s==='id'||s==='zh'?s:'en');r.lang=g;}catch(e){r.setAttribute('data-theme','dark');}try{if(location.pathname!=='/')return;if(sessionStorage.getItem('portfolio.seen'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;r.classList.add('ld');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/Unbounded-800.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <AppProviders>
          <Loader />
          <RevealObserver />
          <CursorFX />
          <div className="progress" aria-hidden="true" />
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <CatalogModal />
          <ChatWidget />
        </AppProviders>
      </body>
    </html>
  );
}
