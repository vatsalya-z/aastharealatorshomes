import fs from "fs";
import path from "path";
import { Property, PropertyFilterParams } from "@/types/property";
import rawProperties from "@/data/all_properties.json";

const DATA_FILE = path.join(process.cwd(), "src", "data", "all_properties.json");

// In-memory cache
let propertiesCache: Property[] = rawProperties as unknown as Property[];

function saveToDisk(data: Property[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
    propertiesCache = data;
  } catch (error) {
    console.error("Failed to write to all_properties.json:", error);
  }
}

export function getAllProperties(): Property[] {
  return propertiesCache;
}

export function getPropertyBySlug(slug: string): Property | null {
  const normalized = slug.trim().toLowerCase();
  return propertiesCache.find((p) => p.slug.toLowerCase() === normalized) || null;
}

export function getPropertyById(id: string): Property | null {
  return propertiesCache.find((p) => p.id === id) || null;
}

export function getRelatedProperties(property: Property, limit = 3): Property[] {
  return propertiesCache
    .filter((p) => p.id !== property.id && (p.city === property.city || p.category === property.category))
    .slice(0, limit);
}

export function getDistinctFilterValues() {
  const cities = Array.from(new Set(propertiesCache.map((p) => p.city).filter(Boolean))).sort();
  const builders = Array.from(new Set(propertiesCache.map((p) => p.builder?.name).filter(Boolean))).sort();
  const possessions = Array.from(new Set(propertiesCache.map((p) => p.possession).filter(Boolean))).sort();
  const categories = Array.from(new Set(propertiesCache.map((p) => p.category).filter(Boolean))).sort();
  const configs = Array.from(new Set(propertiesCache.map((p) => p.configs).filter(Boolean))).sort();

  return { cities, builders, possessions, categories, configs };
}

export function filterAndSortProperties(params: PropertyFilterParams) {
  let list = [...propertiesCache];

  // 1. Search Query
  if (params.search) {
    const q = params.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.builder?.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.locality?.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  // 2. City
  if (params.city && params.city !== "all") {
    list = list.filter((p) => p.city.toLowerCase() === params.city!.toLowerCase());
  }

  // 3. Builder
  if (params.builder && params.builder !== "all") {
    list = list.filter((p) => p.builder?.name.toLowerCase() === params.builder!.toLowerCase());
  }

  // 4. BHK / Config
  if (params.bhk && params.bhk !== "all") {
    list = list.filter((p) => p.configs.toLowerCase().includes(params.bhk!.toLowerCase()));
  }

  // 5. Category
  if (params.category && params.category !== "all") {
    list = list.filter((p) => p.category.toLowerCase() === params.category!.toLowerCase());
  }

  // 6. Possession status
  if (params.possession && params.possession !== "all") {
    list = list.filter((p) => p.possession.toLowerCase() === params.possession!.toLowerCase());
  }

  // 7. Budget range (priceLakh)
  if (params.minPrice !== undefined && !isNaN(params.minPrice)) {
    list = list.filter((p) => p.priceLakh >= params.minPrice!);
  }
  if (params.maxPrice !== undefined && !isNaN(params.maxPrice)) {
    list = list.filter((p) => p.priceLakh <= params.maxPrice!);
  }

  // 8. Amenity filter
  if (params.amenity && params.amenity !== "all") {
    const aKey = params.amenity.toLowerCase();
    list = list.filter((p) => {
      if (p.amenities && p.amenities[aKey]) return true;
      if (p.amenityList && p.amenityList.some((a) => a.key.toLowerCase().includes(aKey) && a.available)) return true;
      return false;
    });
  }

  // 9. Sorting
  if (params.sort === "price-asc") {
    list.sort((a, b) => (a.priceLakh || 0) - (b.priceLakh || 0));
  } else if (params.sort === "price-desc") {
    list.sort((a, b) => (b.priceLakh || 0) - (a.priceLakh || 0));
  } else if (params.sort === "newest") {
    list.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  const total = list.length;
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, params.limit || 12);
  const totalPages = Math.ceil(total / limit);
  const paginated = list.slice((page - 1) * limit, page * limit);

  return {
    properties: paginated,
    total,
    page,
    limit,
    totalPages,
  };
}

export function createProperty(data: Partial<Property>): Property {
  const id = data.id || `prop-${Date.now()}`;
  const slug =
    data.slug ||
    data.name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") ||
    id;

  const now = new Date().toISOString();
  const newProperty: Property = {
    id,
    slug,
    name: data.name || "Untitled Property",
    subtitle: data.subtitle || "Premium Residential",
    description: data.description || "",
    builder: data.builder || { name: "Aastha Partner Developer" },
    city: data.city || "Greater Noida",
    locality: data.locality || "",
    category: data.category || "Luxury",
    kind: data.kind || "Apartment",
    configs: data.configs || "3 BHK",
    possession: data.possession || "Under Construction",
    possessionDate: data.possessionDate || "Dec 2028",
    reraId: data.reraId || "",
    priceLakh: data.priceLakh || 150,
    pricePerSqFt: data.pricePerSqFt || 12000,
    priceRangeLabel: data.priceRangeLabel || `₹${data.priceLakh || 1.5} Cr Onwards`,
    areaAcres: data.areaAcres || 5,
    towers: data.towers || 4,
    totalUnits: data.totalUnits || 200,
    image: data.image || "/images/properties/default-prop.jpg",
    gallery: data.gallery || [],
    layout: data.layout || "",
    videoUrl: data.videoUrl || "",
    gradient: data.gradient || ["var(--primary)", "var(--primary-hover)"],
    amenities: data.amenities || { pool: true, gym: true, security: true, clubhouse: true },
    amenityList: data.amenityList || [],
    location: data.location || { metroKm: 2, airportKm: 25 },
    investment: data.investment || { appreciationPct: 12 },
    floorPlans: data.floorPlans || [],
    createdAt: now,
    updatedAt: now,
  };

  const updated = [newProperty, ...propertiesCache];
  saveToDisk(updated);
  return newProperty;
}

export function updateProperty(id: string, updates: Partial<Property>): Property | null {
  const index = propertiesCache.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const updatedProperty: Property = {
    ...propertiesCache[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = [...propertiesCache];
  updatedList[index] = updatedProperty;
  saveToDisk(updatedList);
  return updatedProperty;
}

export function deleteProperty(id: string): boolean {
  const initialLength = propertiesCache.length;
  const filtered = propertiesCache.filter((p) => p.id !== id);
  if (filtered.length === initialLength) return false;

  saveToDisk(filtered);
  return true;
}
