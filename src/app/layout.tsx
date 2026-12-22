import type { Metadata } from "next";
import { Playfair_Display, Cinzel, Open_Sans } from "next/font/google";
import "./globals.css";
import { FieldStateSync } from "@/components/ui/FieldStateSync";
import { DatePicker } from "@/components/ui/DatePicker";
import { PlaceholderSync } from "@/components/ui/PlaceholderSync";
import { StackedTables } from "@/components/ui/StackedTables";
import { ThemeScript } from "@/components/ui/ThemeScript";
import { FontSwitch } from "@/components/ui/FontSwitch";

// MET brand typography: Playfair Display (primary), Lovelace Text
// (secondary — commercial, not
// loaded; captions and supporting text use Cinzel by request).
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});
// Form fields only: Open Sans reads better at small sizes.
const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MET Company Portal",
  description: "MET Travel & Tours internal operations portal",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${cinzel.variable} ${openSans.variable}`} suppressHydrationWarning>
      <body>
        <ThemeScript />
        {children}
        <FieldStateSync />
        <DatePicker />
        <PlaceholderSync />
        <StackedTables />
        <FontSwitch />
      </body>
    </html>
  );
}
