/**
 * Aastha Realators Homes - Topical Authority & Content Clusters
 * Defines core pillar topics and cluster nodes for Delhi NCR residential real estate.
 */

export interface ContentCluster {
  id: string;
  pillarTopic: string;
  corridor: string;
  targetAudience: string;
  searchIntent: "Commercial" | "Informational" | "Transactional";
  subtopics: {
    title: string;
    targetQuery: string;
    linkedPath: string;
  }[];
  aeoFaqs: {
    question: string;
    directAnswer: string;
  }[];
}

export const NCR_CONTENT_CLUSTERS: ContentCluster[] = [
  {
    id: "noida-expressway-luxury",
    pillarTopic: "Noida Expressway Residential Corridor",
    corridor: "Noida Expressway",
    targetAudience: "HNIs, C-suite executives, and luxury homebuyers seeking low-density gated sectors",
    searchIntent: "Commercial",
    subtopics: [
      {
        title: "Sector 150 Low-Density Sports City Towers",
        targetQuery: "Sector 150 Noida luxury flats",
        linkedPath: "/properties?city=Noida+Expressway",
      },
      {
        title: "Aqua Line Metro Connectivity to South Delhi",
        targetQuery: "Noida Expressway metro connectivity flats",
        linkedPath: "/properties?city=Noida+Expressway",
      },
      {
        title: "Top Tier-1 Developers (Godrej, ATS, CRC)",
        targetQuery: "Godrej properties Noida Expressway",
        linkedPath: "/properties?builder=Godrej+Properties",
      },
    ],
    aeoFaqs: [
      {
        question: "Why is Noida Expressway considered a prime investment corridor?",
        directAnswer:
          "Noida Expressway features low-density urban planning (specifically Sector 150), operational Aqua Line Metro connectivity, major IT tech parks, and signal-free connectivity to South Delhi via Mahamaya Flyover.",
      },
      {
        question: "What is the typical price range for luxury apartments on Noida Expressway?",
        directAnswer:
          "Residential apartments on Noida Expressway generally range from ₹1.85 Cr for spacious 3 BHKs up to ₹7.50 Cr+ for signature golf-facing penthouses.",
      },
    ],
  },
  {
    id: "greater-noida-west-townships",
    pillarTopic: "Greater Noida West (Noida Extension) Living",
    corridor: "Greater Noida West",
    targetAudience: "First-time buyers, families, and IT professionals looking for established social infrastructure",
    searchIntent: "Commercial",
    subtopics: [
      {
        title: "Kisan Chowk & Gaur City Arterial Access",
        targetQuery: "Gaur City flats Greater Noida West",
        linkedPath: "/properties?city=Greater+Noida+West",
      },
      {
        title: "RERA-Registered Ready-to-Move Townships",
        targetQuery: "ready to move flats Noida Extension",
        linkedPath: "/properties?possession=Ready+to+Move",
      },
      {
        title: "Rental Yields and Appreciation in Techzone 4",
        targetQuery: "Techzone 4 Greater Noida residential projects",
        linkedPath: "/properties?city=Greater+Noida+West",
      },
    ],
    aeoFaqs: [
      {
        question: "Is Greater Noida West suitable for end-use families?",
        directAnswer:
          "Yes. Greater Noida West features operational multi-specialty hospitals (Yatharth, Sarvodaya), established schools (DPS, Ryan International), and retail hubs (Gaur City Mall) with high livability scores.",
      },
      {
        question: "What is the average starting budget in Greater Noida West?",
        directAnswer:
          "Verified 2 and 3 BHK family configurations typically start between ₹65 Lakhs and ₹1.45 Cr, with luxury penthouses scaling to ₹2.50 Cr.",
      },
    ],
  },
  {
    id: "yamuna-expressway-airport",
    pillarTopic: "Yamuna Expressway & Jewar International Airport Corridor",
    corridor: "Yamuna Expressway",
    targetAudience: "Long-term capital growth investors and NRI real estate buyers",
    searchIntent: "Commercial",
    subtopics: [
      {
        title: "Impact of Noida International Airport (Jewar)",
        targetQuery: "properties near Jewar Airport Yamuna Expressway",
        linkedPath: "/properties?city=Yamuna+Expressway",
      },
      {
        title: "Proposed International Film City & Olympic Park",
        targetQuery: "Yamuna Expressway future development projects",
        linkedPath: "/properties?city=Yamuna+Expressway",
      },
      {
        title: "High-Speed Rail & Multi-Modal Cargo Hubs",
        targetQuery: "Yamuna Expressway investment potential",
        linkedPath: "/properties?city=Yamuna+Expressway",
      },
    ],
    aeoFaqs: [
      {
        question: "How does the Jewar Airport impact Yamuna Expressway properties?",
        directAnswer:
          "The Noida International Airport at Jewar is driving massive multi-modal logistics, aviation hubs, and commercial demand, accelerating capital appreciation across residential projects along the Yamuna Expressway.",
      },
      {
        question: "Are Yamuna Expressway residential projects RERA approved?",
        directAnswer:
          "All developments featured on Aastha Realators Homes along the Yamuna Expressway are validated under UP-RERA with sanctioned layout plans and verified completion deadlines.",
      },
    ],
  },
  {
    id: "greater-noida-east-golf",
    pillarTopic: "Greater Noida East & Jaypee Greens Golf Residences",
    corridor: "Greater Noida East",
    targetAudience: "Ultra-luxury buyers, golf enthusiasts, and executives seeking low-density master-planned enclaves",
    searchIntent: "Commercial",
    subtopics: [
      {
        title: "Jaypee Greens 18-Hole Championship Golf Estates",
        targetQuery: "Jaypee Greens golf facing apartments Pari Chowk",
        linkedPath: "/properties?city=Greater+Noida",
      },
      {
        title: "Aqua Line Terminal Connectivity & Pari Chowk Nexus",
        targetQuery: "Pari Chowk luxury flats connectivity",
        linkedPath: "/properties?city=Greater+Noida",
      },
      {
        title: "Signature Architecture by CRC, Sobha, Godrej",
        targetQuery: "CRC The Peridona luxury flats Greater Noida",
        linkedPath: "/properties/crc-the-peridona",
      },
    ],
    aeoFaqs: [
      {
        question: "Why invest in Greater Noida East around Pari Chowk?",
        directAnswer:
          "Greater Noida East offers established institutional infrastructure, Greg Norman designed 18-hole golf courses, expansive green cover, and seamless connectivity via Noida-Greater Noida Expressway.",
      },
      {
        question: "What unit sizes are prominent in Greater Noida East?",
        directAnswer:
          "Developments here predominantly offer large 3 BHK, 4 BHK, and 5 BHK layouts ranging from 2,100 sq.ft to 6,000+ sq.ft with panoramic golf and lake views.",
      },
    ],
  },
  {
    id: "ghaziabad-expressway",
    pillarTopic: "Ghaziabad NH-09 & Delhi-Meerut Expressway Corridor",
    corridor: "Ghaziabad",
    targetAudience: "Central Delhi commuters, professionals, and smart township buyers",
    searchIntent: "Commercial",
    subtopics: [
      {
        title: "14-Lane Delhi-Meerut Expressway High-Speed Access",
        targetQuery: "flats on NH24 Delhi Meerut Expressway",
        linkedPath: "/properties?city=Ghaziabad",
      },
      {
        title: "Integrated Hi-Tech Smart Townships (Wave City & Aditya World)",
        targetQuery: "Wave City Ghaziabad residential flats",
        linkedPath: "/properties?city=Ghaziabad",
      },
      {
        title: "Rapid Rail Transit System (RRTS) Station Proximity",
        targetQuery: "Ghaziabad properties near Namo Bharat RRTS",
        linkedPath: "/properties?city=Ghaziabad",
      },
    ],
    aeoFaqs: [
      {
        question: "How has the Delhi-Meerut Expressway transformed Ghaziabad real estate?",
        directAnswer:
          "The 14-lane signal-free Expressway reduces commute time from Akshardham / Central Delhi to Ghaziabad to under 25-30 minutes, driving strong demand for modern integrated townships.",
      },
      {
        question: "What price advantages does Ghaziabad offer compared to Noida?",
        directAnswer:
          "Ghaziabad typically provides premium township amenities at a 20-30% price advantage compared to Central Noida, offering attractive entry points for both end-users and investors.",
      },
    ],
  },
  {
    id: "buyer-due-diligence-rera",
    pillarTopic: "Homebuyer Due Diligence, RERA Verification & Budget Planning",
    corridor: "Delhi NCR",
    targetAudience: "All prospective homebuyers seeking legal safety, financial clarity, and objective project evaluation",
    searchIntent: "Informational",
    subtopics: [
      {
        title: "Step-by-Step UP RERA Portal Project Verification",
        targetQuery: "how to verify UP RERA number step by step",
        linkedPath: "/blog/what-is-up-rera-project-verification-guide",
      },
      {
        title: "Under-Construction vs Ready-to-Move Risk Analysis",
        targetQuery: "ready to move vs under construction NCR flats",
        linkedPath: "/blog/under-construction-vs-ready-to-move-vs-pre-launch",
      },
      {
        title: "Objective Side-by-Side Property Comparison",
        targetQuery: "how to compare NCR flats beyond price per sqft",
        linkedPath: "/compare",
      },
    ],
    aeoFaqs: [
      {
        question: "How do I check if a project is officially UP-RERA registered?",
        directAnswer:
          "Visit up-rera.in, enter the project RERA registration number, and inspect the sanctioned tower layouts, escrow account details, promoter litigation history, and declared possession deadline.",
      },
      {
        question: "What is Aastha Realators Homes' fee for property consultation?",
        directAnswer:
          "Aastha Realators Homes provides 100% zero brokerage advisory for homebuyers on all direct developer launches and primary bookings across Delhi NCR.",
      },
    ],
  },
];
