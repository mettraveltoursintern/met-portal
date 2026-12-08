import { Eye, Target } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { companyBrandFixture as data } from "@/lib/fixtures/company-brand";
import styles from "./page.module.css";

const vision =
  "To be the leading travel agency in the Philippines known for personalized service, data-informed planning, and world-class travel experiences.";
const mission =
  "MET Travel & Tours Corp. (METTT) — executing strategy and achieving growth across domestic and international travel, immigration consultancy, aviation immersion, and corporate travel management.";

export default function CompanyBrandPage() {
  return (
    <div className={styles.page}>
      <Breadcrumb />

      <section className={styles.intro}>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          MET Travel &amp; Tours Corp. (METTT)
        </p>
        <h1 className={styles.title}>Who We Are</h1>
        <p className={styles.introBody}>{data.intro}</p>

        <blockquote className={styles.tagline}>
          <span className={styles.quoteMark} aria-hidden="true">
            &ldquo;
          </span>
          {data.tagline}
        </blockquote>

        <div className={styles.badgeRow}>
          {data.accreditationBadges.map((badge) => (
            <Badge key={badge.label} tone={badge.tone}>
              {badge.label}
            </Badge>
          ))}
        </div>
      </section>

      <section className={styles.split}>
        <div className={`${styles.splitCol} ${styles.splitColTeal}`}>
          <span className={`${styles.splitIcon} ${styles.splitIconTeal}`} aria-hidden="true">
            <Eye size={18} />
          </span>
          <h2 className={styles.sectionHeading}>Vision</h2>
          <p className={styles.splitBody}>{vision}</p>
        </div>
        <div className={`${styles.splitCol} ${styles.splitColPink}`}>
          <span className={`${styles.splitIcon} ${styles.splitIconPink}`} aria-hidden="true">
            <Target size={18} />
          </span>
          <h2 className={styles.sectionHeading}>Mission</h2>
          <p className={styles.splitBody}>{mission}</p>
        </div>
      </section>
    </div>
  );
}
