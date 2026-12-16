"use client";
import { Fragment, useState } from "react";
import styles from "./CompanyHistory.module.css";

const milestones = [
  {
    year: "1992",
    place: "Dubai",
    title: "M&M Group is founded",
    description: "Amirhossein Moghaddasi, today MET's Chairman-CEO, founds M&M Group in Dubai.",
  },
  {
    year: "2003",
    place: "Dubai",
    title: "Sultan Travel & Tourism is established",
    description: "Sultan Travel & Tourism is established in Dubai, becoming a General Sales Agent (GSA) for major airlines.",
  },
  {
    year: "2022",
    place: "Philippines",
    title: "MET Travel & Tours opens in the Philippines",
    description: "The expansion to the Philippines brings MET Travel & Tours, together with active promotion of the country internationally.",
  },
];

export function Timeline() {
  const [active, setActive] = useState(milestones.length - 1);

  return (
    <section aria-label="Company timeline">
      <div className={styles.timeline}>
        {milestones.map((m, i) => (
          <Fragment key={m.year}>
            <button
              type="button"
              id={`milestone-${m.year}`}
              className={styles.marker}
              data-state={i === active ? "active" : i < active ? "past" : "next"}
              aria-expanded={i === active}
              aria-controls={`milestone-${m.year}-detail`}
              onClick={() => setActive(i)}
            >
              <span className={styles.year}>{m.year}</span>
              <span className={styles.dot} aria-hidden="true">
                {i > 0 && <span className={styles.interval}>{Number(m.year) - Number(milestones[i - 1].year)} years</span>}
              </span>
              <span className={styles.place}>{m.place}</span>
            </button>
            <div
              id={`milestone-${m.year}-detail`}
              role="region"
              aria-labelledby={`milestone-${m.year}`}
              className={styles.detail}
              hidden={i !== active}
            >
              <span className={styles.bigYear} aria-hidden="true">{m.year}</span>
              <div className={styles.story}>
                <h3 className={styles.title}>{m.title}</h3>
                <p className={styles.description}>{m.description}</p>
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
