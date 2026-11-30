export interface PropertyItem {
  id: string;
  slug: string;
  name: string;
  builder: string;
  sector: string;
  corridor: string;
  startingPrice: string;
  bhkConfig: string;
  areaRange: string;
  status: "New Launch" | "Under Construction" | "Pre Launch";
  units: string;
  towers: string;
  metroDistance?: string;
  image: string;
  amenitiesSummary: string;
  connectivitySummary: string;
  floorPlanSummary: string;
  investmentNote: string;
  score: number;
}

export interface StatItem {
  id: string;
  numericValue: number;
  prefix?: string;
  suffix: string;
  label: string;
  sublabel: string;
}

export interface LocationItem {
  id: string;
  name: string;
  propertyCount: number;
  tagline: string;
  image: string;
  href: string;
}

export interface TestimonialItem {
  id: string;
  initials: string;
  name: string;
  role?: string;
  project: string;
  location: string;
  quote: string;
  rating?: number;
  verified: boolean;
}

export const BRAND_INFO = {
  name: "Aastha Realators Homes",
  shortName: "Aastha Realators",
  tagline: "Building Trust, Finding Your Perfect Home",
  reraNumber: "UPRERAAGT0000827072025",
  phone: "+91 9891 321 123",
  phoneHref: "tel:+919891321123",
  email: "contact@aastharealatorshomes.com",
  emailHref: "mailto:contact@aastharealatorshomes.com",
  website: "https://www.aastharealatorshomes.com",
  hours: "Wed–Mon, 10AM–7PM",
  offices: [
    {
      label: "Greater Noida West Office",
      address: "3rd Floor, Plot no 9c, Techzone 4, Greater Noida West 201309",
    },
    {
      label: "Noida Office",
      address: "E-219, 2nd Floor, Sector 63, Noida – 201301",
    },
  ],
  footerDescription:
    "At Aastha Realators Homes, we believe finding the right property should be a transparent and rewarding experience. We help customers explore residential opportunities, understand property options and make confident real estate decisions.",
};

export const TRUST_STATS: StatItem[] = [
  {
    id: "verified-projects",
    numericValue: 50,
    suffix: "+",
    label: "Verified Projects",
    sublabel: "RERA-checked NCR developments",
  },
  {
    id: "scoring-factors",
    numericValue: 5,
    suffix: "",
    label: "Property Scoring Factors",
    sublabel: "Price, amenities, location, builder & ROI",
  },
  {
    id: "compare-time",
    numericValue: 2,
    prefix: "< ",
    suffix: " Min",
    label: "To Compare & Decide",
    sublabel: "Structured side-by-side evaluation",
  },
  {
    id: "properties-found",
    numericValue: 54,
    suffix: "",
    label: "Properties Listed",
    sublabel: "Active residential projects across NCR",
  },
];

export const FEATURED_PROPERTIES: PropertyItem[] = [
  {
    id: "gaurs-alaris",
    slug: "gaurs-alaris-phase-1",
    name: "Gaurs ALARIS (Phase 1)",
    builder: "Gaurs",
    sector: "Sector 22D",
    corridor: "Yamuna Expressway",
    startingPrice: "₹1.32 Cr*",
    bhkConfig: "3BHK+3T / 3BHK+3T+U",
    areaRange: "1,550 – 1,950 sq.ft",
    status: "New Launch",
    units: "1,088 units",
    towers: "8 towers",
    image: "/images/property-1.jpg",
    amenitiesSummary: "Clubhouse, landscaped greens, sports courts & security",
    connectivitySummary: "Direct Yamuna Expressway access near Jewar Airport corridor",
    floorPlanSummary: "Spacious 3 BHK + 3T & Utility layouts",
    investmentNote: "High-growth Sector 22D Yamuna Expressway micro-market",
    score: 94,
  },
  {
    id: "lnt-green-reserve",
    slug: "lnt-green-reserve",
    name: "LnT Green Reserve",
    builder: "LnT",
    sector: "Sector 128",
    corridor: "Noida Expressway",
    startingPrice: "₹5.01 Cr*",
    bhkConfig: "3 / 4 / 5 BHK",
    areaRange: "2,004 – 4,026 sq.ft",
    status: "Under Construction",
    units: "616 units",
    towers: "4 towers",
    metroDistance: "5 min",
    image: "/images/property-2.jpg",
    amenitiesSummary: "Golf-facing residences, luxury club & wellness zones",
    connectivitySummary: "Sector 128 Noida Expressway · 5 min to Metro",
    floorPlanSummary: "3BHK+3T+U to 5BHK+5T+U+FL expansive residences",
    investmentNote: "Tier-1 developer pedigree in prime Sector 128",
    score: 96,
  },
  {
    id: "godrej-arden",
    slug: "godrej-properties-arden",
    name: "Godrej Properties Arden",
    builder: "Godrej Properties",
    sector: "Sigma III",
    corridor: "Greater Noida East",
    startingPrice: "₹1.79 Cr*",
    bhkConfig: "2 / 3 / 4 BHK",
    areaRange: "1,380 – 2,900 sq.ft",
    status: "Under Construction",
    units: "956 units",
    towers: "9 towers",
    metroDistance: "7 min",
    image: "/images/property-3.jpg",
    amenitiesSummary: "Resort-style clubhouse, pool deck & central greens",
    connectivitySummary: "Sigma III, Greater Noida East · 7 min to Metro",
    floorPlanSummary: "Flexible 2, 3 & 4 BHK family floor plans",
    investmentNote: "Strong end-user demand with trusted national brand",
    score: 95,
  },
  {
    id: "experion-saatori",
    slug: "experion-saatori",
    name: "Experion Saatori",
    builder: "Experion",
    sector: "Sector 151",
    corridor: "Noida Expressway",
    startingPrice: "₹2.87 Cr*",
    bhkConfig: "2 / 3 / 4 BHK",
    areaRange: "1,687 – 2,805 sq.ft",
    status: "Under Construction",
    units: "456 units",
    towers: "3 towers",
    metroDistance: "10 min",
    image: "/images/property-4.jpg",
    amenitiesSummary: "Low-density living, podium gardens & multi-tier security",
    connectivitySummary: "Sector 151, Noida Expressway · 10 min to Metro",
    floorPlanSummary: "Well-ventilated 2, 3 & 4 BHK layouts",
    investmentNote: "Low-density project along Noida Expressway growth belt",
    score: 92,
  },
  {
    id: "ska-atlantis",
    slug: "ska-atlantis",
    name: "SKA Atlantis",
    builder: "SKA",
    sector: "NH09/NH24",
    corridor: "Ghaziabad",
    startingPrice: "₹1.63 Cr*",
    bhkConfig: "3 / 4 BHK",
    areaRange: "1,549 – 2,989 sq.ft",
    status: "Under Construction",
    units: "692 units",
    towers: "3 towers",
    metroDistance: "20 min",
    image: "/images/property-5.jpg",
    amenitiesSummary: "Landscaped central park, fitness center & community hall",
    connectivitySummary: "Direct NH09/NH24 connectivity in Ghaziabad",
    floorPlanSummary: "3 & 4 BHK contemporary apartment layouts",
    investmentNote: "Established NH-24 residential corridor with steady absorption",
    score: 90,
  },
  {
    id: "sobha-aurum",
    slug: "sobha-aurum",
    name: "Sobha Aurum",
    builder: "Sobha",
    sector: "Sector 36",
    corridor: "Greater Noida East",
    startingPrice: "₹1.11 Cr*",
    bhkConfig: "1 / 2 / 3 / 4 BHK",
    areaRange: "740 – 2,306 sq.ft",
    status: "Under Construction",
    units: "1,059 units",
    towers: "2 towers",
    metroDistance: "5 min",
    image: "/images/property-6.jpg",
    amenitiesSummary: "Precision engineering, clubhouse & landscaped courts",
    connectivitySummary: "Sector 36, Greater Noida East · 5 min to Metro",
    floorPlanSummary: "1 BHK to 4 BHK versatile configurations",
    investmentNote: "Accessible entry price backed by Sobha build quality",
    score: 97,
  },
];

export const COMPARISON_FACTORS = [
  {
    key: "price",
    label: "Price & Configuration",
    description: "Starting price, BHK options, and super area range",
  },
  {
    key: "amenities",
    label: "Amenities",
    description: "Clubhouse, open greens, and lifestyle infrastructure",
  },
  {
    key: "location",
    label: "Location & Connectivity",
    description: "Expressway frontage and metro station proximity",
  },
  {
    key: "floorPlans",
    label: "Floor Plans",
    description: "Layout efficiency, utility spaces, and unit density",
  },
  {
    key: "investment",
    label: "Investment Potential",
    description: "Builder track record, corridor growth, and ROI outlook",
  },
] as const;

export const POPULAR_LOCATIONS: LocationItem[] = [
  {
    id: "noida-expressway",
    name: "Noida Expressway",
    propertyCount: 10,
    tagline: "Sector 94, 97, 98, 105, 128, 150 & 151 luxury corridors",
    image: "/images/loc-noida-expressway.jpg",
    href: "https://www.aastharealatorshomes.com/#properties",
  },
  {
    id: "greater-noida-east",
    name: "Greater Noida East",
    propertyCount: 10,
    tagline: "Jaypee Greens, Sector 27, 36, Sigma III & Pi-II communities",
    image: "/images/loc-greater-noida-east.jpg",
    href: "https://www.aastharealatorshomes.com/#properties",
  },
  {
    id: "greater-noida-west",
    name: "Greater Noida West",
    propertyCount: 5,
    tagline: "Sector 1, Sector 12 & 16B high-demand family townships",
    image: "/images/loc-greater-noida-west.jpg",
    href: "https://www.aastharealatorshomes.com/#properties",
  },
  {
    id: "ghaziabad",
    name: "Ghaziabad",
    propertyCount: 15,
    tagline: "NH09/NH24 expressway residential towers & integrated parks",
    image: "/images/loc-ghaziabad.jpg",
    href: "https://www.aastharealatorshomes.com/#properties",
  },
  {
    id: "yamuna-expressway",
    name: "Yamuna Expressway",
    propertyCount: 13,
    tagline: "Sector 22A, 22D & Sector 25 emerging growth destination",
    image: "/images/loc-yamuna-expressway.jpg",
    href: "https://www.aastharealatorshomes.com/#properties",
  },
];

export const VERIFIED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "sudershan-singh",
    initials: "SS",
    name: "Sudershan Singh",
    role: "3 BHK Premium Owner",
    project: "Experion Saatori",
    location: "Sector 151, Noida Expressway",
    rating: 5,
    quote:
      "Finding a project with clear land titles and transparent construction milestones felt daunting until I connected with Aastha Realators Homes. Their team provided a side-by-side comparison with other Expressway towers and walked me through all UP-RERA documents before I committed. Exceptional advisory!",
    verified: true,
  },
  {
    id: "pooja-amit-aggarwal",
    initials: "PA",
    name: "Pooja & Amit Aggarwal",
    role: "4 BHK Luxury Buyer",
    project: "CRC Maesta",
    location: "Sector 1, Greater Noida West",
    rating: 5,
    quote:
      "We were looking for a spacious 4 BHK close to the upcoming metro corridor. Aastha Realators Homes organized curated site visits, analyzed floor efficiency, and negotiated flexible builder payment stages that fit our budget perfectly. The transparency was unmatched.",
    verified: true,
  },
  {
    id: "dr-vikramaditya-sharma",
    initials: "VS",
    name: "Dr. Vikramaditya Sharma",
    role: "Luxury Upgrader",
    project: "Godrej Tropical Isle",
    location: "Sector 146, Noida Expressway",
    rating: 5,
    quote:
      "As a practicing doctor, I had zero time to sift through unsolicited broker calls. Aastha Realators acted like genuine fiduciaries—no pushy sales tactics, just factual comparisons on price per sq.ft., clubhouse amenities, and builder delivery track records.",
    verified: true,
  },
  {
    id: "neha-saxena",
    initials: "NS",
    name: "Neha Saxena",
    role: "First-Time Homebuyer",
    project: "Eldeco Live Greens",
    location: "Sector 150, Noida",
    rating: 5,
    quote:
      "Being a first-time homebuyer, I was nervous about legal verifications and bank approvals. The Aastha Realators advisory team handled our home loan paperwork seamlessly and verified every registry clause with total clarity. Now happily moved in!",
    verified: true,
  },
  {
    id: "rajesh-khurana",
    initials: "RK",
    name: "Rajesh Khurana",
    role: "Real Estate Investor",
    project: "Mahagun Medalleo",
    location: "Sector 107, Noida",
    rating: 5,
    quote:
      "I have invested in residential assets across NCR over the last decade, and Aastha Realators Homes offers the sharpest data-driven guidance by far. Their rental yield projections and appreciation analysis for Sector 107 were spot on.",
    verified: true,
  },
  {
    id: "ananya-rohit-verma",
    initials: "RV",
    name: "Ananya & Rohit Verma",
    role: "3 BHK Residence",
    project: "County 107",
    location: "Sector 107, Noida Expressway",
    rating: 5,
    quote:
      "From virtual layout walkthroughs to RERA registry verification and builder handover support, Aastha Realators Homes was with us at every milestone. Truly grateful for their honest guidance and zero-brokerage approach.",
    verified: true,
  },
];
