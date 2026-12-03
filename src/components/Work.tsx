import { work } from "@/content/work";
import { WorkGallery } from "./WorkGallery";
import styles from "./Work.module.css";

export function Work() {
  if (work.length === 0) return null;

  return (
    <section
      className={`section ${styles.section} on-dark`}
      id="work"
      aria-labelledby="work-title"
    >
      <div className="wrap">
        <div className={`head ${styles.head}`}>
          <p className="tag">Our work</p>
          <h2 id="work-title">
            Real sites. <span className={styles.hl}>Real results.</span>
          </h2>
          <p>
            A look at recent projects we&apos;ve delivered for clients across
            data centres, warehouses, labs and commercial facilities.
          </p>
        </div>
        <WorkGallery items={work} />
      </div>
    </section>
  );
}
