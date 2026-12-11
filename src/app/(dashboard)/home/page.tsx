import Image from "next/image";
import { companyBrandFixture as data } from "@/lib/fixtures/company-brand";
import metAvatar from "@/assets/met-avatar.png";
import styles from "./page.module.css";

export default function Page() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroMesh} aria-hidden="true">
          <span className={styles.heroMeshHump} aria-hidden="true" />
          <span className={styles.heroMeshWave} aria-hidden="true" />
          <span className={styles.heroMeshWaveAlt} aria-hidden="true" />
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.heroContent}>
            <h1 className={styles.title} data-hero="">
              Expertly Planned. <span className={styles.titleAccent}>Seamlessly Met.</span>
            </h1>
            <p className={styles.lead}>{data.intro}</p>
          </div>

          <div className={styles.heroVisual}>
            <Image
              src={metAvatar}
              alt="MET corporate avatar"
              className={styles.avatar}
              priority
            />
          </div>
        </div>
      </section>
    </div>
  );
}
