/**
 * Aastha Realators Homes - Internal Linking & Silo Architecture Map
 */

export interface CorridorSilo {
  id: string;
  name: string;
  slug: string;
  queryParam: string;
  description: string;
  metaTitle: string;
  keyHighlights: string[];
}

export const CORRIDOR_SILOS: CorridorSilo[] = [
  {
    id: "noida-expressway",
    name: "Noida Expressway",
    slug: "noida-expressway",
    queryParam: "Noida Expressway",
    description:
      "Premier micro-market known for operational metro lines, elite corporate tech parks, lush Sector 150 sports cities, and high-end residential luxury towers.",
    metaTitle: "Properties in Noida Expressway — Verified Luxury Flats & Penthouses",
    keyHighlights: [
      "Aqua Line Metro connectivity",
      "Direct link to Mahamaya Flyover & South Delhi",
      "Low-density green sectors (150, 128, 137)",
    ],
  },
  {
    id: "greater-noida-west",
    name: "Greater Noida West",
    slug: "greater-noida-west",
    queryParam: "Greater Noida West",
    description:
      "Vibrant residential hub offering excellent social infrastructure, comprehensive family townships, top schools, and high capital growth.",
    metaTitle: "Flats in Greater Noida West (Noida Extension) — Price List & Availability",
    keyHighlights: [
      "Direct access via Kisan Chowk & FNG Expressway",
      "Established shopping malls, hospitals, and educational campuses",
      "High rental yields and affordable luxury options",
    ],
  },
  {
    id: "greater-noida-east",
    name: "Greater Noida East",
    slug: "greater-noida-east",
    queryParam: "Greater Noida East",
    description:
      "Spacious sectors around Jaypee Greens and Pari Chowk boasting international golf courses, knowledge parks, and ultra-luxury estates.",
    metaTitle: "Luxury Residential Projects in Greater Noida East — Jaypee Greens & Pari Chowk",
    keyHighlights: [
      "Signature 18-hole golf course residences",
      "Aqua Line metro terminal stations",
      "Broad arterial roads and expansive green coverage",
    ],
  },
  {
    id: "yamuna-expressway",
    name: "Yamuna Expressway",
    slug: "yamuna-expressway",
    queryParam: "Yamuna Expressway",
    description:
      "High-speed growth corridor adjoining the upcoming Noida International Airport at Jewar, the proposed Olympic Park, and International Film City.",
    metaTitle: "Properties on Yamuna Expressway — Projects Near Jewar International Airport",
    keyHighlights: [
      "Strategic proximity to Noida International Airport (Jewar)",
      "Dedicated multi-modal transit and high-speed rail corridor",
      "Exceptional long-term investment appreciation potential",
    ],
  },
  {
    id: "ghaziabad",
    name: "Ghaziabad",
    slug: "ghaziabad",
    queryParam: "Ghaziabad",
    description:
      "Established residential corridor offering rapid connectivity to central Delhi via the Delhi-Meerut Expressway and Hindon Elevated Road.",
    metaTitle: "Residential Properties in Ghaziabad — NH-24 & Delhi-Meerut Expressway Flats",
    keyHighlights: [
      "14-lane Delhi-Meerut Expressway link",
      "Ready-to-move family communities with ready possession",
      "Established commercial markets and public transit",
    ],
  },
];

export const TOP_BUILDER_SILOS = [
  { name: "Godrej Properties", established: 1990, reputation: "Tier 1 National Brand" },
  { name: "CRC Group", established: 2019, reputation: "Luxury Architecture & Execution" },
  { name: "Gaurs Group", established: 1995, reputation: "Township & High-Density Delivery" },
  { name: "Sobha Limited", established: 1995, reputation: "Backward Integrated German Quality" },
  { name: "ATS HomeKraft", established: 1998, reputation: "Greenery & Timely Allotments" },
  { name: "ACE Group", established: 2010, reputation: "Contemporary High-Rise Luxury" },
];

export function getCorridorInternalLinks(currentCorridor?: string) {
  return CORRIDOR_SILOS.filter((c) => c.queryParam !== currentCorridor).map((c) => ({
    label: `Explore ${c.name} Properties`,
    href: `/properties?city=${encodeURIComponent(c.queryParam)}`,
    description: c.description,
  }));
}
