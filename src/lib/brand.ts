/**
 * MET official brand facts — source of truth is the MET Brand
 * Guidelines PDF, not the generated UI reference (which mislabeled
 * some of this; see master brief 4.1 and the Services & Brand page
 * notes: "Do not trust generated color/type labels; use PDF").
 *
 * This file holds real, approved brand facts (colors, typography
 * names) — unlike the other `lib/fixtures/*` files, it is not
 * synthetic placeholder data. Actual logo/identity-item IMAGE FILES
 * are not included here: the brief prohibits reproducing or
 * hand-drawing the MET logo, so those stay as labeled "pending asset"
 * placeholders until MET supplies the real files.
 */

export interface BrandColor {
  name: string;
  hex: string;
}

export const mainColors: BrandColor[] = [
  { name: "Fuchsia Pink", hex: "#ED3C82" },
  { name: "Aqua Teal", hex: "#0DBAB4" },
  { name: "Pure White", hex: "#FFFFFF" },
];

export const secondaryColors: BrandColor[] = [
  { name: "Ice Aqua", hex: "#E7FFFE" },
  { name: "Mint Green", hex: "#C6FCE8" },
  { name: "Blush Pink", hex: "#FAAAB5" },
];

export interface BrandTypeface {
  role: "Primary" | "Secondary" | "Tertiary (optional)";
  name: string;
  usage: string;
}

export const brandTypefaces: BrandTypeface[] = [
  { role: "Primary", name: "Playfair Display", usage: "Headlines, titles, main body content" },
  { role: "Secondary", name: "Lovelace Text", usage: "Captions, quotes, supporting info" },
  { role: "Tertiary (optional)", name: "Cinzel", usage: "Campaigns, social media, event graphics" },
];

export interface LogoVariant {
  id: string;
  label: string;
  usage: string;
}

export const logoVariants: LogoVariant[] = [
  { id: "pink", label: "Pink", usage: "On white or light greyscale backgrounds" },
  { id: "pink-teal", label: "Pink & Teal", usage: "On white or light greyscale backgrounds" },
  { id: "white-teal", label: "White on Teal", usage: "On the brand teal or other dark backgrounds" },
  { id: "white-pink", label: "White on Pink", usage: "On the brand pink or other dark backgrounds" },
];

export interface IdentityItem {
  id: string;
  label: string;
}

export const identityItems: IdentityItem[] = [
  { id: "uniform", label: "Corporate Uniform" },
  { id: "lanyard", label: "Lanyard" },
  { id: "id-card", label: "ID Card" },
  { id: "business-card", label: "Business Card" },
  { id: "letterhead", label: "Letterhead" },
];

/**
 * Headquarters contact info — taken directly from the "Contact Us"
 * page of the MET Brand Guidelines PDF (real, MET-supplied), not from
 * the AI-generated UI reference or the original internal mockup (a5),
 * both of which show different, unconfirmed details for this same
 * page. This is the one part of the Clark HQ page that is verified;
 * everything else on that page (the office photo, the staff contact
 * directory, service-level figures) is a placeholder.
 */
export const headquarters = {
  address:
    "Bldg. 7212, Clark General Aviation Area, Clark Civil Aviation Complex, CFZ, Pampanga, Philippines 2023",
  region: "Clark Freeport Zone",
  phones: ["+63 999 381 3634", "0919 747 8043"],
  emails: ["admin@metholiday.ph", "marketing@metholiday.ph"],
  facebookUrl: "https://www.facebook.com/profile.php?id=61575609287406",
};
