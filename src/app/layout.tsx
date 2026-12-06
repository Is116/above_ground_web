import type { Metadata } from "next";
import { Bebas_Neue, Inter, Space_Mono } from "next/font/google";
import "./globals.css";

// Self-hosted at build time (no render-blocking request to Google) and preloaded. Components reference
// these through the CSS variables, e.g. fontFamily: "var(--font-mono), monospace".
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas" });
const spaceMono = Space_Mono({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-mono" });
const inter = Inter({ weight: ["300", "400", "500", "600"], subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "AboveGround — Really Underground, Really Outside",
  description: "AboveGround music collective. Est. 2021. Events, music, community.",
  openGraph: {
    title: "AboveGround",
    description: "Really Underground, Really Outside. Est. 2021.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Extensions like Grammarly add attributes to <html>/<body> before hydration; suppressHydrationWarning
    // ignores attribute differences on these two elements only.
    <html lang="en" data-scroll-behavior="smooth" className={`${bebas.variable} ${spaceMono.variable} ${inter.variable}`} suppressHydrationWarning>
      <body style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }} suppressHydrationWarning>
        <div className="noise-overlay" />
        <div className="scanlines" />
        {children}
      </body>
    </html>
  );
}
