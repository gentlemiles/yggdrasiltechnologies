import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { COMPANY_INFO } from "@/lib/site-config";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${COMPANY_INFO.legalName} — Hardware, Mobility, Engineering & Sovereign Compute`,
    template: `%s | ${COMPANY_INFO.legalName}`,
  },
  description:
    "Abuja-headquartered technology company (RC 9111368) powering verified gadgets commerce, pre-order automobile concierge, full-stack IT consultancy, commercial drone media, and Africa-first datacenter infrastructure.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://yggdrasiltechnologies.com"),
  icons: {
    icon: "/brand/logo-mark.svg",
    shortcut: "/brand/logo-mark.svg",
  },
  openGraph: {
    title: COMPANY_INFO.legalName,
    description:
      "Sovereign African digital infrastructure, dark-luxury hardware & automobile sourcing, IT consultancy, and commercial aerial services from Abuja, Nigeria.",
    type: "website",
    locale: "en_NG",
    siteName: COMPANY_INFO.legalName,
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-on-accent"
        >
          Skip to main content
        </a>

        <SmoothScrollProvider>
          <div className="flex min-h-dvh flex-col">
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
