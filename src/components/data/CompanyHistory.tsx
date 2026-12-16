"use client";
import Image from "next/image";
import chairman from "@/assets/history/chairman.webp";
import generalManager from "@/assets/history/general-manager.webp";
import { Timeline } from "./CompanyTimeline";
import styles from "./CompanyHistory.module.css";

// All copy is taken from the MET Travel & Tours company profile; do not add facts it does not state.
const leaders = [
  {
    name: "Amirhossein Moghaddasi",
    role: "Chairman-CEO",
    photo: chairman,
    experience: "30+",
    field: "years in tourism and aviation",
    bio: "A serial entrepreneur who has founded companies in travel, aviation and logistics. He has set up airlines and overseen significant cargo flight operations, and currently leads companies including PHP Express Logistics, PHP Aerospace Technic and PSI Air 2007.",
  },
  {
    name: "Fatemeh Moghaddasi",
    role: "General Manager",
    photo: generalManager,
    experience: "20+",
    field: "years in travel and tourism",
    bio: "Her expertise is in increasing sales, profitability and market share, building strong relationships with travel partners and crafting marketing strategies.",
  },
];

export function CompanyHistory() {
  return (
    <div className={styles.page}>
      <p className={styles.intro}>
        From ventures founded in <em>Dubai</em> to MET Travel &amp; Tours in the <em>Philippines</em>, now based at Clark Freeport Zone, Pampanga.
      </p>

      <Timeline />

      <section className={styles.leadership} aria-labelledby="leadership-heading">
        <h2 id="leadership-heading">The people leading it</h2>
        <div className={styles.leaders}>
          {leaders.map((person) => (
            <article key={person.name} className={styles.leader}>
              <div className={styles.portrait}>
                <Image src={person.photo} alt={person.name} fill sizes="(max-width: 700px) 40vw, 200px" />
              </div>
              <div>
                <h3>{person.name}</h3>
                <p className={styles.role}>{person.role}</p>
                <p className={styles.experience}>
                  <strong>{person.experience}</strong> {person.field}
                </p>
                <p className={styles.bio}>{person.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
