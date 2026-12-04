/**
 * DEV FIXTURE — Company & Brand page content.
 *
 * This is explicitly synthetic placeholder data for the UI-only
 * milestone (master brief section 9, step 2). It must never be treated
 * as verified MET records. Replace with real data once a backend and
 * MET-approved source content exist.
 *
 * Per instruction: the IATA accreditation badge is omitted for now
 * pending confirmation of the real code.
 */

export const companyBrandFixture = {
  tagline: "Expertly Planned. Seamlessly Met.",
  intro:
    "Welcome to the official Executive Board & Operations Portal of MET Travel & Tours Corp. (METTT) — executing strategy and achieving growth across domestic and international travel, immigration consultancy, aviation immersion, and corporate travel management.",
  accreditationBadges: [
    { label: "DOT-R03-TTA-02808-2025", tone: "neutral" as const },
    { label: "PhilGEPS Registered", tone: "success" as const },
    { label: "TPB-TTA-309-2026", tone: "neutral" as const },
  ],
  resourceCards: [
    {
      variant: "promise" as const,
      badgeLabel: "Official Brand Promise",
      title: "Vision, Mission & Official Tagline",
      description:
        '"Expertly Planned. Seamlessly Met." — to be the leading travel agency in the Philippines known for personalized service, data-informed planning, and world-class travel experiences.',
    },
    {
      variant: "palette" as const,
      badgeLabel: "#ED3C82 · #0DBAB4 · #FFFFFF",
      title: "Official Brand Guidelines & Palette",
      description:
        "Anchored on Fuchsia Pink (#ED3C82), Aqua Teal (#0DBAB4), and Pure White (#FFFFFF), paired with secondary Ice Aqua, Mint Green, and Blush Pink.",
    },
    {
      variant: "identity" as const,
      badgeLabel: "Corporate Identity & Uniforms",
      title: "Executive Identity & Clark Hub",
      description:
        "Headquartered at Clark Freeport Zone, Pampanga — serving major aviation, institutional, government, and international accounts.",
    },
  ],
};
