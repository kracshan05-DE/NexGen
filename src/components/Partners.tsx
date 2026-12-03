import Image from "next/image";
import type React from "react";
import { resolvedPartners } from "@/lib/flags";
import type { Partner } from "@/content/social-proof";
import { Icon } from "./Icon";
import { PlaceholderNote } from "./PlaceholderNote";
import styles from "./Partners.module.css";

/*
 * Logos come in every shape, from square badges to long wordmarks. Giving them
 * all the same height makes wordmarks dominate, so each is sized to roughly
 * the same visual area instead, within sensible limits.
 */
const LOGO_AREA = 4800;
function logoHeight({ width, height }: { width: number; height: number }) {
  const ratio = width / height;
  return Math.round(Math.min(60, Math.max(26, Math.sqrt(LOGO_AREA / ratio))));
}

function PartnerMark({ partner, decorative = false }: { partner: Partner; decorative?: boolean }) {
  if (partner.logo) {
    return (
      <Image
        src={partner.logo}
        alt={decorative ? "" : partner.name}
        className={styles.logoImg}
        style={{ "--logo-h": `${logoHeight(partner.logo)}px` } as React.CSSProperties}
        sizes="240px"
      />
    );
  }
  return (
    <>
      {partner.glyph && (
        <Icon
          name={partner.glyph}
          strokeWidth={1.6}
          style={{ color: partner.glyphColour }}
        />
      )}
      <span className={styles.text}>
        {partner.name}
        {partner.descriptor && <small>{partner.descriptor}</small>}
      </span>
    </>
  );
}

/** Renders nothing until there is at least one partner to show. */
export function Partners() {
  const { items, isPlaceholder } = resolvedPartners;
  if (items.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="partners-title">
      <div className="wrap">
        <div className={styles.head}>
          <p className={styles.badge}>Our Partners</p>
          <h2 id="partners-title">Trusted by facility and property teams</h2>
          <p>We partner with industry-leading organisations across Australia</p>
          {isPlaceholder && <PlaceholderNote what="these partner names" />}
        </div>
      </div>

      {/*
        Moving content needs a way to stop it (WCAG 2.2.2). A checkbox does
        that with CSS alone, so the section ships no JavaScript.
      */}
      <label className={styles.pause}>
        <input type="checkbox" />
        <span>Pause logos</span>
      </label>
      <div className={styles.runner}>
        <ul
          className={styles.track}
          style={{ "--duration": `${items.length * 3.5}s` } as React.CSSProperties}
        >
          {items.map((partner) => (
            <li key={partner.name} className={styles.item}>
              <PartnerMark partner={partner} />
            </li>
          ))}
          {/* Second copy makes the loop seamless; hidden from assistive tech. */}
          {items.map((partner) => (
            <li
              key={`${partner.name}-repeat`}
              className={`${styles.item} ${styles.repeat}`}
              aria-hidden="true"
            >
              <PartnerMark partner={partner} decorative />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
