import type { Metadata } from "next";
import { Playfair_Display, Cinzel } from "next/font/google";
import "./globals.css";
import { FieldStateSync } from "@/components/ui/FieldStateSync";

// MET brand typography: Playfair Display (primary), Lovelace Text
// (secondary — commercial, not
// loaded; captions and supporting text use Cinzel by request).
const playfair = Playfair_Display({
  variable: "--font-playfair",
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
    <html lang="en" className={`${playfair.variable} ${cinzel.variable} `}>
      <body>
        {children}
        <FieldStateSync />
      </body>
    </html>
  );
}
