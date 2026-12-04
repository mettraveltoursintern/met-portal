import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Inter is the provisional internal-UI typeface (master brief 4.1).
// It is NOT MET's official brand typography (Playfair Display /
// Lovelace Text / Cinzel) — see Brand Guidelines & Avatar page.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MET Executive OS",
  description: "MET Travel & Tours internal operations portal",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
