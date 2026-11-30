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

export interface InternalLinkItem {
  title: string;
  href: string;
  description?: string;
  category: "Corridor" | "Property" | "Guide" | "Tool";
}

/**
 * Master Page-to-Page Internal Link Architecture
 * Eliminates orphan pages and channels internal PageRank to commercial hubs.
 */
export const INTERNAL_LINK_MAP: Record<string, InternalLinkItem[]> = {
  "/": [
    { title: "Browse 54+ Verified NCR Developments", href: "/properties", category: "Property", description: "Comprehensive catalog of UP-RERA registered luxury projects." },
    { title: "Compare Properties Side-by-Side", href: "/compare", category: "Tool", description: "Audit pricing, carpet area efficiency, and RERA status." },
    { title: "NCR Prime Residential Corridors", href: "/locations", category: "Corridor", description: "Explore micro-market pricing trends and infrastructure." },
    { title: "Real Estate Research & Investment Guides", href: "/blog", category: "Guide", description: "Legal due diligence, RERA audit checklists, and price trends." },
  ],
  "/properties": [
    { title: "Compare Selected NCR Properties", href: "/compare", category: "Tool", description: "Evaluate carpet area efficiency and specifications." },
    { title: "Micro-Market Location Directory", href: "/locations", category: "Corridor", description: "Find apartments filtered by specific expressway corridor." },
    { title: "UP-RERA Project Verification Guide", href: "/blog/what-is-up-rera-project-verification-guide", category: "Guide", description: "Learn how to verify approvals and escrow records." },
    { title: "Home Loan & Budget Planning Guide", href: "/blog/home-loan-and-budget-planning-guide-delhi-ncr", category: "Guide", description: "Calculate registry, stamp duty, and total acquisition cost." },
  ],
  "/compare": [
    { title: "Explore All Properties", href: "/properties", category: "Property", description: "Add up to 4 developments to your comparison tray." },
    { title: "Under-Construction vs Ready-to-Move Analysis", href: "/blog/under-construction-vs-ready-to-move-vs-pre-launch", category: "Guide", description: "Financial and risk evaluation of property stages." },
    { title: "Smart Way to Compare NCR Properties", href: "/blog/smart-way-to-compare-ncr-properties", category: "Guide", description: "Framework for evaluating density and layout efficiency." },
  ],
  "/locations": [
    { title: "Noida Expressway Luxury Corridor", href: "/locations/noida-expressway", category: "Corridor", description: "Sectors 105, 128, 150 & 151 low-density luxury towers." },
    { title: "Greater Noida West (Noida Extension)", href: "/locations/greater-noida-west", category: "Corridor", description: "Integrated family townships in Techzone 4 & Gaur City." },
    { title: "Greater Noida East & Pari Chowk", href: "/locations/greater-noida-east", category: "Corridor", description: "Signature golf residences around Jaypee Greens." },
    { title: "Yamuna Expressway Jewar Airport Corridor", href: "/locations/yamuna-expressway", category: "Corridor", description: "High-growth sectors adjoining Noida International Airport." },
    { title: "Ghaziabad NH-09 Smart City Corridor", href: "/locations/ghaziabad", category: "Corridor", description: "Wave City & Aditya World City express highway homes." },
  ],
  "/blog": [
    { title: "UP-RERA Project Verification Checklist", href: "/blog/what-is-up-rera-project-verification-guide", category: "Guide", description: "Legal due diligence tutorial for NCR homebuyers." },
    { title: "Noida Expressway Buying Guide 2026", href: "/blog/noida-expressway-flat-buying-guide", category: "Guide", description: "Sector-by-sector analysis of top luxury towers." },
    { title: "Browse Verified NCR Properties", href: "/properties", category: "Property", description: "Direct developer listings with zero buyer brokerage." },
    { title: "Book a Physical Site Visit with Cab Assistance", href: "/contact", category: "Tool", description: "Doorstep consultation and curated property visits." },
  ],
};

/**
 * Generate Hierarchical Breadcrumb Navigation List
 */
export function getBreadcrumbTrail(pathname: string): { name: string; url: string }[] {
  const parts = pathname.split("/").filter(Boolean);
  const breadcrumbs: { name: string; url: string }[] = [{ name: "Home", url: "/" }];

  let currentPath = "";
  for (const part of parts) {
    currentPath += `/${part}`;
    let name = part.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    if (part === "properties") name = "Properties";
    if (part === "locations") name = "Locations";
    if (part === "compare") name = "Compare";
    if (part === "blog") name = "Blog";
    if (part === "about") name = "About Us";
    if (part === "contact") name = "Contact";

    breadcrumbs.push({ name, url: currentPath });
  }

  return breadcrumbs;
}

