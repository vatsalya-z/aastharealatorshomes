import { Property } from "@/types/property";
import { BRAND_INFO } from "@/data/homepage";

const BASE_URL = "https://www.aastharealatorshomes.com";

/**
 * 1. Organization Schema
 * Establishes brand entity authority, official UP-RERA registration,
 * contact coordinates, and social connectivity.
 */
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${BASE_URL}/#organization`,
    name: BRAND_INFO.name,
    legalName: "Aastha Realators Homes Private Limited",
    alternateName: ["Aastha Realators", "Aastha Realators NCR"],
    url: BASE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${BASE_URL}/#logo`,
      url: `${BASE_URL}/brand/logo-dark.svg`,
      contentUrl: `${BASE_URL}/brand/logo-dark.svg`,
      caption: "Aastha Realators Homes Logo",
      width: 240,
      height: 60,
    },
    image: `${BASE_URL}/images/hero-main.jpg`,
    description: BRAND_INFO.footerDescription,
    telephone: BRAND_INFO.phone,
    email: BRAND_INFO.email,
    priceRange: "₹₹₹₹",
    knowsAbout: [
      "Delhi NCR Real Estate",
      "UP-RERA Compliance",
      "Luxury Residential Apartments",
      "Noida Expressway Properties",
      "Greater Noida West Developments",
      "Yamuna Expressway Investment Corridors",
      "Commercial Real Estate Consultation",
    ],
    identifier: {
      "@type": "PropertyValue",
      name: "UP-RERA Agent Registration Number",
      value: BRAND_INFO.reraNumber,
    },
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: "3rd Floor, Plot no 9c, Techzone 4",
        addressLocality: "Greater Noida West",
        postalCode: "201309",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
      {
        "@type": "PostalAddress",
        streetAddress: "E-219, 2nd Floor, Sector 63",
        addressLocality: "Noida",
        postalCode: "201301",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
    ],
    areaServed: [
      {
        "@type": "City",
        name: "Noida",
        sameAs: "https://en.wikipedia.org/wiki/Noida",
      },
      {
        "@type": "City",
        name: "Greater Noida",
        sameAs: "https://en.wikipedia.org/wiki/Greater_Noida",
      },
      {
        "@type": "AdministrativeArea",
        name: "Yamuna Expressway",
        sameAs: "https://en.wikipedia.org/wiki/Yamuna_Expressway",
      },
      {
        "@type": "City",
        name: "Ghaziabad",
        sameAs: "https://en.wikipedia.org/wiki/Ghaziabad",
      },
      {
        "@type": "AdministrativeArea",
        name: "Delhi National Capital Region",
        sameAs: "https://en.wikipedia.org/wiki/National_Capital_Region_(India)",
      },
    ],
  };
}

/**
 * 2. Multi-Branch LocalBusiness Schema
 * Essential for Google Maps discovery and Local SEO across both branches.
 */
export function getLocalBusinessSchema() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      "@id": `${BASE_URL}/#branch-greater-noida-west`,
      name: `${BRAND_INFO.name} — Greater Noida West Office`,
      url: `${BASE_URL}/contact`,
      telephone: BRAND_INFO.phone,
      email: BRAND_INFO.email,
      parentOrganization: {
        "@id": `${BASE_URL}/#organization`,
      },
      image: `${BASE_URL}/images/hero-ncr-skyline.jpg`,
      priceRange: "₹₹₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress: "3rd Floor, Plot no 9c, Techzone 4",
        addressLocality: "Greater Noida West",
        postalCode: "201309",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 28.5961,
        longitude: 77.4418,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "10:00",
          closes: "19:00",
        },
      ],
      hasMap: "https://maps.google.com/?q=Techzone+4+Greater+Noida+West",
    },
    {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      "@id": `${BASE_URL}/#branch-noida-sector-63`,
      name: `${BRAND_INFO.name} — Sector 63 Noida Office`,
      url: `${BASE_URL}/contact`,
      telephone: BRAND_INFO.phone,
      email: BRAND_INFO.email,
      parentOrganization: {
        "@id": `${BASE_URL}/#organization`,
      },
      image: `${BASE_URL}/images/hero-main.jpg`,
      priceRange: "₹₹₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress: "E-219, 2nd Floor, Sector 63",
        addressLocality: "Noida",
        postalCode: "201301",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 28.628,
        longitude: 77.3828,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "10:00",
          closes: "19:00",
        },
      ],
      hasMap: "https://maps.google.com/?q=Sector+63+Noida+Uttar+Pradesh",
    },
  ];
}

/**
 * 3. WebSite Schema with SearchAction
 * Powers Sitelinks Search Box directly in Google search results.
 */
export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    url: BASE_URL,
    name: BRAND_INFO.name,
    alternateName: "Aastha Realators",
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/properties?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en-IN",
  };
}

/**
 * 4. BreadcrumbList Schema
 * Formats breadcrumbs for SERP display (Home > Properties > Godrej Crown).
 */
export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

/**
 * 5. RealEstateListing Schema
 * Rich snippet schema for individual project pages.
 */
export function getRealEstateListingSchema(property: Property) {
  const propertyUrl = `${BASE_URL}/properties/${property.slug}`;
  const images = [
    property.image.startsWith("http") ? property.image : `${BASE_URL}${property.image}`,
    ...(property.gallery || []).map((img) => (img.startsWith("http") ? img : `${BASE_URL}${img}`)),
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": `${propertyUrl}/#listing`,
    name: `${property.name} by ${property.builder?.name || "Premier Developer"}`,
    headline: `${property.name} in ${property.locality || property.city}`,
    description: property.description,
    url: propertyUrl,
    datePosted: property.createdAt || "2025-01-01T00:00:00Z",
    dateModified: property.updatedAt || property.createdAt || "2025-01-01T00:00:00Z",
    image: images,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      price: property.priceLakh ? property.priceLakh * 100000 : undefined,
      lowPrice: property.priceLakh ? property.priceLakh * 100000 : undefined,
      highPrice: property.priceLakh ? property.priceLakh * 135000 : undefined,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        priceType: "https://schema.org/ListPrice",
        billingIncrement: property.priceRangeLabel || "₹ Request on Request",
      },
      availability:
        property.possession === "Ready to Move"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      validFrom: "2025-01-01",
    },
    about: {
      "@type": "Accommodation",
      name: property.name,
      description: property.description,
      numberOfRooms: property.configs || "3-4 BHK",
      numberOfBathroomsTotal: 3,
      numberOfBedrooms: property.configs ? parseInt(property.configs, 10) || 3 : 3,
      amenityFeature: Object.entries(property.amenities || {})
        .filter(([, v]) => Boolean(v))
        .map(([k]) => ({
          "@type": "LocationFeatureSpecification",
          name: k.charAt(0).toUpperCase() + k.slice(1),
          value: true,
        })),
      address: {
        "@type": "PostalAddress",
        addressLocality: property.locality || property.city,
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
      geo:
        property.location?.latitude && property.location?.longitude
          ? {
              "@type": "GeoCoordinates",
              latitude: property.location.latitude,
              longitude: property.location.longitude,
            }
          : undefined,
    },
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
    identifier: property.reraId
      ? {
          "@type": "PropertyValue",
          name: "UP-RERA Registration Number",
          value: property.reraId,
        }
      : undefined,
  };
}

/**
 * 6. FAQPage Schema
 * Powers Google Rich Results FAQ snippets and generative engine Q&A extraction.
 */
export function getFAQPageSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * 7. CollectionPage Schema for Property Catalog
 */
export function getCollectionPageSchema(properties: Property[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${BASE_URL}/properties/#collection`,
    url: `${BASE_URL}/properties`,
    name: "Verified Residential Properties in Delhi NCR — Aastha Realators Homes",
    description:
      "Explore 54+ UP-RERA registered residential developments across Noida Expressway, Greater Noida West, Yamuna Expressway, and Ghaziabad.",
    isPartOf: {
      "@id": `${BASE_URL}/#website`,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Properties", item: `${BASE_URL}/properties` },
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: properties.slice(0, 30).map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${BASE_URL}/properties/${p.slug}`,
        name: `${p.name} (${p.city})`,
      })),
    },
  };
}

/**
 * 8. AboutPage Schema with Organization Entity & Breadcrumbs
 */
export function getAboutPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${BASE_URL}/about/#webpage`,
    url: `${BASE_URL}/about`,
    name: "About Aastha Realators Homes — UP-RERA Registered Real Estate Advisory",
    description: BRAND_INFO.footerDescription,
    isPartOf: {
      "@id": `${BASE_URL}/#website`,
    },
    mainEntity: {
      "@id": `${BASE_URL}/#organization`,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "About Us", item: `${BASE_URL}/about` },
      ],
    },
  };
}

/**
 * 9. ContactPage Schema with Multi-Branch Coordination & Breadcrumbs
 */
export function getContactPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${BASE_URL}/contact/#webpage`,
    url: `${BASE_URL}/contact`,
    name: "Contact Aastha Realators Homes — Certified Real Estate Advisory Desks",
    description: "Connect with our RERA-certified advisors for project inventory, site visit cabs, and personalized NCR residential advisory.",
    isPartOf: {
      "@id": `${BASE_URL}/#website`,
    },
    mainEntity: {
      "@id": `${BASE_URL}/#organization`,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Contact Us", item: `${BASE_URL}/contact` },
      ],
    },
  };
}

/**
 * 10. RealEstateService Schema
 */
export function getRealEstateServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${BASE_URL}/#service-advisory`,
    serviceType: "Real Estate Advisory & Property Comparison",
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Delhi National Capital Region (NCR)",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Residential Real Estate Advisory Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Objective Side-by-Side Property Comparison",
            description: "Benchmarking price, RERA compliance, carpet efficiency, and metro transit times across 54+ NCR residential developments.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Complimentary Site Visit Coordination",
            description: "Direct on-site tours with dedicated cab assistance and developer inventory walkthroughs.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "UP-RERA Compliance Verification",
            description: "Detailed regulatory title checks, approved floor plan reviews, and sanctioned possession milestone auditing.",
          },
        },
      ],
    },
  };
}

/**
 * 11. BlogPosting Schema
 */
export function getBlogPostingSchema(blog: {
  slug: string;
  title: string;
  metaDescription?: string;
  excerpt?: string;
  coverImage: string;
  coverImageAlt?: string;
  datePublished: string;
  dateModified: string;
  author: string;
  category: string;
  categorySlug: string;
}) {
  const articleUrl = `${BASE_URL}/blog/${blog.slug}`;
  const fullCoverImageUrl = blog.coverImage.startsWith("http")
    ? blog.coverImage
    : `${BASE_URL}${blog.coverImage}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    isPartOf: {
      "@type": "WebPage",
      "@id": articleUrl,
      url: articleUrl,
      name: blog.title,
    },
    headline: blog.title,
    description: blog.metaDescription || blog.excerpt,
    image: fullCoverImageUrl,
    datePublished: blog.datePublished,
    dateModified: blog.dateModified,
    author: {
      "@type": "Organization",
      name: blog.author || BRAND_INFO.name,
      url: BASE_URL,
    },
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    articleSection: blog.category,
    inLanguage: "en-IN",
  };
}

/**
 * 12. Location Hub & Corridor Page Schema (Place + ItemList)
 */
export function getLocationPageSchema(
  location: {
    slug: string;
    name: string;
    metaDescription: string;
    keySectors: string[];
    geoCoordinates?: { latitude: number; longitude: number };
  },
  properties: Property[]
) {
  const locationUrl = `${BASE_URL}/locations/${location.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": `${locationUrl}#place`,
    name: `${location.name} Real Estate Corridor`,
    description: location.metaDescription,
    url: locationUrl,
    address: {
      "@type": "PostalAddress",
      addressLocality: location.name,
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    geo: location.geoCoordinates
      ? {
          "@type": "GeoCoordinates",
          latitude: location.geoCoordinates.latitude,
          longitude: location.geoCoordinates.longitude,
        }
      : undefined,
    containsPlace: location.keySectors.map((sector) => ({
      "@type": "Place",
      name: sector,
    })),
    mainEntity: {
      "@type": "ItemList",
      name: `RERA-Registered Properties in ${location.name}`,
      itemListElement: properties.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${BASE_URL}/properties/${p.slug}`,
        name: `${p.name} by ${p.builder?.name || "Developer"}`,
      })),
    },
  };
}

/**
 * 13. Blog Category Hub Schema (CollectionPage + ItemList)
 */
export function getBlogCategoryPageSchema(
  category: {
    slug: string;
    name: string;
    description: string;
  },
  blogs: {
    slug: string;
    title: string;
  }[]
) {
  const categoryUrl = `${BASE_URL}/blog/category/${category.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${categoryUrl}#collection`,
    url: categoryUrl,
    name: `${category.name} Guides & Intelligence | Aastha Realators Homes`,
    description: category.description,
    isPartOf: {
      "@id": `${BASE_URL}/#website`,
    },
    mainEntity: {
      "@type": "ItemList",
      name: `${category.name} Articles`,
      itemListElement: blogs.map((b, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${BASE_URL}/blog/${b.slug}`,
        name: b.title,
      })),
    },
  };
}
