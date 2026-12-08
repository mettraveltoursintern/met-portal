import Image from "next/image";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { companyBrandFixture as data } from "@/lib/fixtures/company-brand";
import metAvatar from "@/assets/met-avatar.jpg";
import styles from "./page.module.css";

export default function Page() {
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
    </div>
  );
}
