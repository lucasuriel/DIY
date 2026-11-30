import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import "./ui.css";
import "./landing.css";
import "./studio.css";

export const metadata: Metadata = {
  title: "DIY Sandbox",
  description: "See how industry builds it, then build it yourself from what you have.",
};

export const viewport: Viewport = {
  themeColor: "#f3f3f5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Geist is self-hosted through next/font, so headlines render in the right face on
  // first paint with no layout shift. Newsreader is only used for Ziji's big moments
  // and loads lazily from the page.
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
