import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { companyBrandFixture as data } from "@/lib/fixtures/company-brand";
import styles from "./page.module.css";

const sections = data.resourceCards.filter((card) => card.variant !== "palette");

export default function CompanyBrandPage() {
  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <h1 className={styles.title}>Company Information</h1>
        <p className={styles.description}>
          Vision, mission, official tagline, executive identity, and headquarters information
          for MET Travel &amp; Tours Corp.
        </p>
      </div>

      <div className={styles.sections}>
        {sections.map((card) => (
          <section key={card.title} className={styles.block}>
            <p className={styles.blockLabel}>{card.badgeLabel}</p>
            <h2 className={styles.blockTitle}>{card.title}</h2>
            <p className={styles.blockBody}>{card.description}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
