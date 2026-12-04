"use client";

import { usePathname } from "next/navigation";
import { navGroups } from "@/lib/nav/registry";

/**
 * Single breadcrumb in the page body: "<Group> / <Page>". Derived from
 * the nav registry so it can never disagree with the sidebar.
 */
export function Breadcrumb() {
  const pathname = usePathname();

  for (const group of navGroups) {
    const link = group.links.find((item) => pathname.startsWith(item.href));
    if (link) {
      return (
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            marginBottom: "var(--space-sm)",
          }}
        >
          <span style={{ color: "var(--brand)", fontWeight: 500 }}>{group.label}</span>
          <span style={{ margin: "0 6px", color: "var(--text-muted)" }}>/</span>
          {link.label}
        </p>
      );
    }
  }

  return null;
}
