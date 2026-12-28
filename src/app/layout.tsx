import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
// v2.0: site-wide additions load here, right after the design system (no longer through Contact.tsx).
import "./v06.css";
import { SITE } from "@/content/site";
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
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  // Preview mode: ask search engines not to index (set NEXT_PUBLIC_ALLOW_INDEXING=true at launch).
  robots: SITE.allowIndexing ? { index: true, follow: true } : { index: false, follow: false, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  themeColor: "#141210",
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
        {!SITE.allowIndexing && <p className="preview-ribbon glass" aria-hidden="true">Preview · not indexed</p>}
      </body>
    </html>
  );
}
