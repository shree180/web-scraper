import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Scraper Studio — Self-Healing Amazon Scraper",
  description:
    "Complete self-healing data pipeline built with Bright Data Scraper Studio. Turn any Amazon search into structured, quality-audited product data with zero-downtime schema evolution.",
  openGraph: {
    title: "Scraper Studio — Self-Healing Amazon Scraper",
    description: "Complete self-healing data pipeline built with Bright Data Scraper Studio",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-body">
        {children}
      </body>
    </html>
  );
}
