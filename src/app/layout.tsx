import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
// v2.0: site-wide additions load here, right after the design system (no longer through Contact.tsx).
import "./v06.css";
import { SITE } from "@/content/site";
import { INDEXABLE } from "@/lib/seo";
import { BOOT_SCRIPT } from "@/lib/prefs";
import { Logo } from "@/components/Logo";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/Contact";
import { InkField } from "@/components/InkField";
import { SignalCursor } from "@/components/SignalCursor";
import { PageTransitions } from "@/components/PageTransitions";
import { DesignerView } from "@/components/DesignerView";
import { WalkthroughHost } from "@/components/WalkthroughHost";
import { SmoothScroll } from "@/components/SmoothScroll";
import { IntroSkip } from "@/components/IntroSkip";
import { Analytics } from "@/components/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  // v3.7: indexable only on the Production deployment with NEXT_PUBLIC_ALLOW_INDEXING=true (see lib/seo.ts).
  robots: INDEXABLE
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // v3.7: browser chrome follows the visitor’s theme.
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#141210" },
    { media: "(prefers-color-scheme: light)", color: "#F3EFE9" }, // matches --bg in the light theme
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" data-theme="dark" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="intro-ov" aria-hidden="true"><Logo animated /></div>
        <InkField />
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
          <Contact />
        </main>
        <Footer />
        <WalkthroughHost />
        <DesignerView />
        <PageTransitions />
        <SignalCursor />
        <SmoothScroll />
        <IntroSkip />
        <Analytics />
        <div id="cn-announcer" className="sr-only" aria-live="polite" aria-atomic="true" />
        {!INDEXABLE && <p className="preview-ribbon glass" aria-hidden="true">Preview · not indexed</p>}
      </body>
    </html>
  );
}
