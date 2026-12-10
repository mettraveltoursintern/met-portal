import type { Metadata } from "next";
import { Playfair_Display, Cinzel, Inter } from "next/font/google";
import "./globals.css";

// MET brand typography: Playfair Display (primary), Lovelace Text
// (secondary — commercial; Inter
// is the free stand-in), Cinzel (tertiary, campaigns/social/events).
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MET Executive OS",
  description: "MET Travel & Tours internal operations portal",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${cinzel.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
