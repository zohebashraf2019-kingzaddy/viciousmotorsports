import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import { business, siteUrl } from "@/config/business";
import { localBusinessJsonLd } from "@/lib/seo";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import MobileNavigation from "@/components/MobileNavigation";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${business.name} | Custom Wheels, Tires, Lift Kits & Alignments in Reno, NV`,
    template: `%s | ${business.name} Reno`,
  },
  description: business.description,
  keywords: [
    "tire shop Reno",
    "custom wheels Reno NV",
    "lift kits Reno",
    "lowering springs Reno",
    "wheel alignment Reno",
    "brake repair Reno",
    "TPMS service Reno",
    "Vicious Motorsports",
    "VMS Tires",
  ],
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.ico", apple: "/apple-icon.png" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: business.name,
    title: `${business.name} — Reno, NV`,
    description: business.description,
    images: [{ url: "/branding/og-image.jpg", width: 1200, height: 630, alt: business.name }],
  },
  twitter: { card: "summary_large_image", images: ["/branding/og-image.jpg"] },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = { themeColor: "#080808", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <body className="bg-ink text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()) }}
        />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-volt focus:px-4 focus:py-2 focus:text-black">
          Skip to content
        </a>
        <SmoothScroll />
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <MobileNavigation />
        <Analytics />
      </body>
    </html>
  );
}
