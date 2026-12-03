import type { StaticImageData } from "next/image";
import liugong from "@/assets/partners/liugong.png";
import jfcAustralia from "@/assets/partners/jfc-australia.png";
import serenityOrthodontics from "@/assets/partners/serenity-orthodontics.png";
import bartGroup from "@/assets/partners/bart-group.png";
import rallyPickleball from "@/assets/partners/rally-pickleball.png";
import westsideSmashRepairs from "@/assets/partners/westside-smash-repairs.png";
import dameNellieMelbaKindergarten from "@/assets/partners/dame-nellie-melba-kindergarten.png";
import microboss from "@/assets/partners/microboss.png";
import westCrane from "@/assets/partners/west-crane.png";
import futureSuperStars from "@/assets/partners/future-super-stars.png";
import jerky3099 from "@/assets/partners/3099-jerky.png";
import smashx from "@/assets/partners/smashx.png";
import westendPallets from "@/assets/partners/westend-pallets.png";
import eyecandyEyelashes from "@/assets/partners/eyecandy-eyelashes.png";
import saltMovementRecovery from "@/assets/partners/salt-movement-recovery.png";
import type { IconName } from "@/components/Icon";

/**
 * SOCIAL PROOF — read before editing.
 *
 * The two arrays at the top (`testimonials`, `partners`) are what the
 * live site shows. An empty array hides its section.
 * Add an entry only when it is real and the client has permission to publish it:
 * a testimonial must be a genuine quote from a genuine customer, and a partner
 * logo needs that company's consent.
 *
 * The `placeholder*` arrays below are the illustrative content from the client's
 * original design. They render ONLY when SHOW_PLACEHOLDER_CONTENT=true (preview
 * builds), with a visible "placeholder" label, so the design can be reviewed
 * without invented endorsements ever being presented to the public as real.
 */

export type Testimonial = {
  quote: string;
  /** Person's name, or their job title if they asked not to be named. */
  attribution: string;
  /** Company or a description of it, e.g. "Industrial distribution facility, NSW". */
  context: string;
};

export type Partner = {
  name: string;
  /** Optional line under the name, e.g. the partner's sector. */
  descriptor?: string;
  /** Imported logo file. Real partners should always have one. */
  logo?: StaticImageData;
  /** Placeholder-only: a generic glyph drawn beside the name. */
  glyph?: IconName;
  glyphColour?: string;
};

// ---------------------------------------------------------------------------
// Live content — real, verified, permission granted.
// ---------------------------------------------------------------------------
export const testimonials: Testimonial[] = [];
/** Client logos supplied by Nexgen (V13 design). Confirm each client is happy to be listed. */
export const partners: Partner[] = [
  { name: "LiuGong", logo: liugong },
  { name: "JFC Australia", logo: jfcAustralia },
  { name: "Serenity Orthodontics", logo: serenityOrthodontics },
  { name: "Bart Group", logo: bartGroup },
  { name: "The Rally Pickleball", logo: rallyPickleball },
  { name: "Westside Smash Repairs", logo: westsideSmashRepairs },
  { name: "Dame Nellie Melba Kindergarten", logo: dameNellieMelbaKindergarten },
  { name: "Microboss", logo: microboss },
  { name: "West Crane Services", logo: westCrane },
  { name: "Future Super Stars Early Learning Centre", logo: futureSuperStars },
  { name: "3099 Jerky", logo: jerky3099 },
  { name: "SmashX", logo: smashx },
  { name: "Westend Pallets", logo: westendPallets },
  { name: "EyeCandy Eyelashes", logo: eyecandyEyelashes },
  { name: "SALT Movement & Recovery", logo: saltMovementRecovery },
];

// ---------------------------------------------------------------------------
// Illustrative content from the original design. Preview builds only.
// ---------------------------------------------------------------------------
export const placeholderTestimonials: Testimonial[] = [
  {
    quote:
      "Nexgen took over our warehouse contract with two weeks' notice after our last provider dropped the ball. The scope was documented on day one, crews turned up on time, and reporting has been spot-on ever since.",
    attribution: "Operations Manager",
    context: "Industrial distribution facility, NSW",
  },
  {
    quote:
      "We needed a partner who actually understood cleanroom protocols, not just standard commercial cleaning. The air-particle testing reports have made our audits far less stressful.",
    attribution: "Facilities Lead",
    context: "Pharmaceutical manufacturing site, VIC",
  },
  {
    quote:
      "Fixed pricing, one contract, one point of contact across three sites. That alone has saved our facilities team hours every month, without chasing three separate contractors.",
    attribution: "Portfolio Manager",
    context: "Commercial property group, QLD",
  },
];

export const placeholderPartners: Partner[] = [
  { name: "MERIDIAN", descriptor: "PROPERTY & FACILITIES", glyph: "gem", glyphColour: "#1B4FDB" },
  { name: "HARBORLINE", descriptor: "LOGISTICS", glyph: "harbour", glyphColour: "#0E9488" },
  { name: "BLUESTONE", descriptor: "COMMERCIAL PROPERTY", glyph: "building", glyphColour: "#334155" },
  { name: "NORTHGATE", descriptor: "RETAIL & SHOPPING CENTRES", glyph: "retail", glyphColour: "#D98A15" },
  { name: "COASTAL FREIGHT", descriptor: "DISTRIBUTION", glyph: "truck", glyphColour: "#123CA8" },
  { name: "APEX INDUSTRIAL", descriptor: "MANUFACTURING", glyph: "peak", glyphColour: "#4B5563" },
];
