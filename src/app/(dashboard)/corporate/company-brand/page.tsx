import { UserRound, Target, Palette, Landmark } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ResourceCard, type ResourceCardVariant } from "@/components/data/ResourceCard";
import { companyBrandFixture as data } from "@/lib/fixtures/company-brand";
import styles from "./page.module.css";

const resourceIcons: Record<ResourceCardVariant, LucideIcon> = {
  promise: Target,
  palette: Palette,
  identity: Landmark,
};

export default function CompanyBrandPage() {
  return (
    <div className={styles.page}>
      <Breadcrumb />

      <section className={styles.hero}>
        <div>
          <h1 className={styles.title}>{data.tagline}</h1>
          <p className={styles.lead}>{data.intro}</p>
          <div className={styles.badgeRow}>
            {data.accreditationBadges.map((badge) => (
              <Badge key={badge.label} tone={badge.tone}>
                {badge.label}
              </Badge>
            ))}
          </div>
        </div>

        <div
          className={styles.heroVisual}
          style={{
            borderRadius: "var(--radius-lg)",
            background: "var(--brand-soft)",
            color: "var(--brand)",
            display: "grid",
            placeItems: "center",
          }}
          aria-label="MET corporate avatar placeholder — not an approved brand asset"
          role="img"
        >
          <UserRound size={48} strokeWidth={1.5} aria-hidden="true" />
        </div>
      </section>

      <div className={styles.cardGrid}>
        {data.resourceCards.map((card) => (
          <ResourceCard
            key={card.title}
            variant={card.variant}
            badgeIcon={resourceIcons[card.variant]}
            badgeLabel={card.badgeLabel}
            icon={resourceIcons[card.variant]}
            title={card.title}
            description={card.description}
          />
        ))}
      </div>
    </div>
  );
}
