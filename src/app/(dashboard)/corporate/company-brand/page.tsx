import Image from "next/image";
import { Target, Palette, Landmark } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ResourceCard, type ResourceCardVariant } from "@/components/data/ResourceCard";
import { companyBrandFixture as data } from "@/lib/fixtures/company-brand";
import metAvatar from "@/assets/met-avatar.jpg";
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

        <div className={styles.heroVisual}>
          <Image
            src={metAvatar}
            alt="MET corporate avatar"
            className={styles.avatar}
            priority
          />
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
