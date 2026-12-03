import type { StaticImageData } from "next/image";
import clubhouse from "@/assets/work/clubhouse-upholstery.jpg";
import sofa from "@/assets/work/office-sofa-steam-clean.jpg";
import reception from "@/assets/work/reception-floor-scrub.jpg";
import retail from "@/assets/work/retail-floor-clean.jpg";
import rug from "@/assets/work/rug-deep-wash.jpg";
import stoneTile from "@/assets/work/stone-tile-machine-scrub.jpg";
import warehouse from "@/assets/work/warehouse-floor-scrub.jpg";

/**
 * "Our work" gallery: real jobs by Nexgen crews.
 *
 * Order matters on wide screens: the first photo is shown large and the
 * fifth spans two columns. To add a photo, put the file in src/assets/work/
 * and add an entry here.
 */
export type WorkItem = {
  image: StaticImageData;
  /** Describes the photo for people who cannot see it. */
  alt: string;
  tag: string;
  title: string;
  caption: string;
};

export const work: WorkItem[] = [
  {
    image: warehouse,
    alt: "Nexgen cleaner running a rotary scrubber across a grey epoxy warehouse floor",
    tag: "Floor scrubbing",
    title: "Warehouse floor scrub & degrease",
    caption: "Industrial epoxy floor · Rotary scrubber",
  },
  {
    image: retail,
    alt: "Cleaner scrubbing the floor of a retail store between shelving",
    tag: "Floor scrubbing",
    title: "Retail store floor clean",
    caption: "Trading-hours clean in a live retail floor",
  },
  {
    image: reception,
    alt: "Cleaner machine-scrubbing a polished concrete floor beside an office reception desk",
    tag: "Floor scrubbing",
    title: "Reception floor scrub",
    caption: "Polished concrete · Commercial office",
  },
  {
    image: sofa,
    alt: "Cleaner in high-visibility vest steam cleaning a grey fabric office sofa",
    tag: "Sofa cleaning",
    title: "Office sofa steam clean",
    caption: "Fabric upholstery hot-water extraction",
  },
  {
    image: stoneTile,
    alt: "Floor scrubbing machine and foam on large stone floor tiles",
    tag: "Floor scrubbing",
    title: "Stone tile machine scrub",
    caption: "Large-format tiles · Scrub & recover",
  },
  {
    image: rug,
    alt: "Cleaner deep washing a patterned rug with a hot-water extraction wand",
    tag: "Carpet washing",
    title: "Rug deep wash",
    caption: "Hot-water extraction in a community space",
  },
  {
    image: clubhouse,
    alt: "Two cleaners extracting dirt from lounge upholstery in a clubhouse lobby",
    tag: "Sofa cleaning",
    title: "Clubhouse lounge upholstery",
    caption: "Lobby furniture refresh · On-site extraction",
  },
];
