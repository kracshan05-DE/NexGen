/**
 * Single source of truth for business details.
 * Anything set to `null` is treated as "not supplied yet" and is left out of
 * the rendered site, so a placeholder can never reach production by accident.
 */
export const site = {
  name: "Nexgen Facility Management",
  shortName: "Nexgen",
  legalName: "Nexgen Facility Management Pty Ltd",
  title:
    "Nexgen Facility Management | Commercial Cleaning & Compliance-Led Maintenance",
  description:
    "Nexgen Facility Management delivers WHS-compliant cleaning and maintenance for data centres, cleanrooms, warehouses and commercial facilities across Australia. Fixed-scope quoting, one point of contact, 24/7 response.",
  summary:
    "Specialist cleaning and facility maintenance for critical, controlled and commercial environments across Australia.",
  locale: "en-AU",
  phone: { display: "+61 416 616 719", href: "tel:+61416616719", e164: "+61416616719" },
  /** Public contact address, shown on the site. Enquiry emails are sent to ENQUIRY_TO_EMAIL. */
  email: "sales@nexgen-facilities.com",
  cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
  /** Time zone used for dates in the admin dashboard. */
  timeZone: "Australia/Sydney",

  // --- To be supplied by the client -------------------------------------
  /** Australian Business Number, e.g. "12 345 678 901". */
  abn: "63 680 548 743" as string | null,
  /** Year the business was established, e.g. 2010. */
  established: null as number | null,
  social: {
    linkedin: null as string | null,
    facebook: null as string | null,
  },
  legal: {
    /**
     * The /privacy page ships as a draft written to match what this site
     * actually does with enquiry data. Set to true once the client (or their
     * adviser) has reviewed and approved the wording. Until then the page is
     * not published on the live site.
     */
    privacyPolicyApproved: false as boolean,
  },
} as const;

/**
 * Hero figures. Each is a claim the business must be able to back up
 * (Australian Consumer Law): confirm them with the client before launch.
 */
export const stats = [
  {
    value: "15",
    suffix: "+",
    label: "Years experience",
    detail: "In commercial facility cleaning and maintenance",
    icon: "calendar",
  },
  {
    value: "500",
    suffix: "+",
    label: "Facilities serviced",
    detail: "Across data centres, labs and warehouses",
    icon: "warehouse",
  },
  {
    value: "8",
    suffix: "",
    label: "Service sectors",
    detail: "Specialist crews for every environment",
    icon: "layers",
  },
  {
    value: "100",
    suffix: "%",
    label: "WHS compliant",
    detail: "Every crew, every site, every visit",
    icon: "shield",
  },
] as const;

export const heroChecks = [
  "WHS & insurance compliant crews",
  "Fixed-scope, fixed-fee quoting",
  "Free on-site assessment",
  "24/7 emergency response",
] as const;
