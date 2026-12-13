import type { Metadata, Viewport } from "next";
import { Baloo_2, Baloo_Bhai_2, Hind_Vadodara, IBM_Plex_Mono } from "next/font/google";
import { profile } from "@/content";
import "./globals.css";

// Baloo Bhai 2 draws Latin and Gujarati in one hand; Baloo 2 is the same design for Devanagari.
const display = Baloo_Bhai_2({ variable: "--font-display-gu", subsets: ["latin", "gujarati"], weight: ["600", "700"], display: "swap" });
const displayDevanagari = Baloo_2({ variable: "--font-display-dev", subsets: ["devanagari"], weight: ["600", "700"], display: "swap", preload: false });
const body = Hind_Vadodara({ variable: "--font-body", subsets: ["latin", "gujarati"], weight: ["400", "500", "600"], display: "swap" });
const ledger = IBM_Plex_Mono({ variable: "--font-ledger", subsets: ["latin"], weight: ["500", "600"], display: "swap" });

const description = `${profile.role} in ${profile.location}. ${profile.headline}`;

export const metadata: Metadata = {
  title: `${profile.name} · ${profile.role}`,
  description,
  authors: [{ name: profile.name }],
  openGraph: { title: `${profile.name} · ${profile.role}`, description, type: "profile" },
  twitter: { card: "summary", title: `${profile.name} · ${profile.role}`, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5ecd7" },
    { media: "(prefers-color-scheme: dark)", color: "#1f1812" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${display.variable} ${displayDevanagari.variable} ${body.variable} ${ledger.variable} khata-margin antialiased`}>
        {children}
      </body>
    </html>
  );
}
