export interface Builder {
  id?: string;
  name: string;
  rating?: number;
  established?: number;
  deliveredProjects?: number;
  logoColor?: string;
}

export interface AmenityItem {
  key: string;
  label: string;
  available: boolean;
}

export interface AmenitiesSummary {
  pool?: boolean;
  gym?: boolean;
  clubhouse?: boolean;
  security?: boolean;
  sports?: boolean;
  kidsArea?: boolean;
  coworking?: boolean;
  powerBackup?: boolean;
  [key: string]: boolean | undefined;
}

export interface FloorPlan {
  config: string;
  areaSqFt?: number;
  carpetAreaSqFt?: number;
  balconyAreaSqFt?: number;
  builtUpAreaSqFt?: number;
  priceLabel?: string;
  image?: string;
}

export interface PropertyLocation {
  metroKm?: number | null;
  hospitalKm?: number | null;
  schoolKm?: number | null;
  airportKm?: number | null;
  connectivityIndex?: number | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface PropertyInvestment {
  appreciationPct?: number;
  rentalYieldPct?: number;
  demandIndex?: number;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  builder: Builder;
  city: string;
  locality?: string;
  category: string; // "Luxury" | "Premium" | "Ultra Luxury"
  kind: string; // "Apartment" | "Penthouse" | "Villa"
  configs: string; // "2 BHK", "3 BHK", "4 BHK", etc.
  possession: string; // "Under Construction" | "New Launch" | "Pre Launch" | "Ready to Move"
  possessionDate?: string;
  reraId?: string;
  priceLakh: number;
  pricePerSqFt?: number;
  priceRangeLabel: string;
  areaAcres?: number;
  towers?: number;
  totalUnits?: number;
  image: string;
  gallery: string[];
  layout?: string;
  videoUrl?: string;
  gradient?: string[];
  amenities: AmenitiesSummary;
  amenityList: AmenityItem[];
  location: PropertyLocation;
  investment?: PropertyInvestment;
  floorPlans: FloorPlan[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyFilterParams {
  search?: string;
  city?: string;
  builder?: string;
  bhk?: string;
  category?: string;
  possession?: string;
  minPrice?: number;
  maxPrice?: number;
  amenity?: string;
  sort?: "price-asc" | "price-desc" | "newest" | "relevant";
  page?: number;
  limit?: number;
}
