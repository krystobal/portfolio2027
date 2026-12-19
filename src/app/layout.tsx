import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SITE } from "@/content/site";
import { BOOT_SCRIPT } from "@/lib/prefs";
import { jsonLd } from "@/lib/seo";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/Contact";
import { Logo } from "@/components/Logo";
import { SignalCursor } from "@/components/SignalCursor";
import { BackgroundField } from "@/components/BackgroundField";
import { PageTransitions } from "@/components/PageTransitions";
import { DesignerView } from "@/components/DesignerView";
import { SmoothScroll } from "@/components/SmoothScroll";
import { IntroSkip } from "@/components/IntroSkip";
import { WalkthroughHost } from "@/components/WalkthroughHost";
import { Analytics } from "@/components/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  formatDetection: { telephone: false },
  alternates: { canonical: "/" },
  openGraph: { type: "profile", locale: SITE.locale, siteName: SITE.name, title: SITE.title, description: SITE.description, url: "/" },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  // Preview mode: ask search engines not to index (see START-HERE guide, part 6)
  robots: SITE.allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#141210", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" data-theme="dark" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        <BackgroundField />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Contact />
        <Footer />

        <div className="intro-ov" aria-hidden="true"><Logo animated /></div>
        <div id="cn-announcer" className="sr-only" role="status" aria-live="polite" aria-atomic="true" />
        {!SITE.allowIndexing && <p className="preview-ribbon" aria-hidden="true">Preview · not indexed</p>}
        <WalkthroughHost />
        <DesignerView />
        <PageTransitions />
        <SignalCursor />
        <SmoothScroll />
        <IntroSkip />
        <Analytics />
      </body>
    </html>
  );
}
