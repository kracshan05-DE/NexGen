import type { StaticImageData } from "next/image";
import iicrc from "@/assets/certifications/iicrc-certified-firm.webp";
import labourHire from "@/assets/certifications/labour-hire-authority.webp";

/**
 * Licences and certifications shown in the hero.
 *
 * Only list a body here if Nexgen currently holds that licence or
 * certification and is allowed to display the logo. A badge implies an
 * endorsement, so a wrong one is misleading conduct under Australian
 * Consumer Law.
 *
 * WorkSafe Victoria is deliberately NOT listed. WorkSafe regulates
 * workplaces; it does not certify or endorse businesses, and its logo is a
 * Victorian Government mark. The file is kept in
 * src/assets/certifications/worksafe-victoria.webp in case the client
 * obtains written permission to use it.
 */
export type Certification = {
  name: string;
  logo: StaticImageData;
  /** Rendered height in pixels; logos have different proportions. */
  height: number;
};

export const certifications: Certification[] = [
  { name: "Labour Hire Authority licensed provider", logo: labourHire, height: 40 },
  { name: "IICRC Certified Firm", logo: iicrc, height: 52 },
];
