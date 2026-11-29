import { NextRequest, NextResponse } from "next/server";
import { filterAndSortProperties, createProperty, getAllProperties } from "@/lib/propertyStore";
import { PropertyFilterParams } from "@/types/property";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const params: PropertyFilterParams = {
      search: searchParams.get("search") || undefined,
      city: searchParams.get("city") || undefined,
      builder: searchParams.get("builder") || undefined,
      bhk: searchParams.get("bhk") || undefined,
      category: searchParams.get("category") || undefined,
      possession: searchParams.get("possession") || undefined,
      amenity: searchParams.get("amenity") || undefined,
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      sort: (searchParams.get("sort") as PropertyFilterParams["sort"]) || "relevant",
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 12,
    };

    // If query has "all=true", return all without pagination
    if (searchParams.get("all") === "true") {
      const all = getAllProperties();
      return NextResponse.json({
        properties: all,
        total: all.length,
      });
    }

    const result = filterAndSortProperties(params);
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name) {
      return NextResponse.json({ error: "Property name is required" }, { status: 400 });
    }

    const newProperty = createProperty(body);
    return NextResponse.json(newProperty, { status: 201 });
  } catch (error) {
    console.error("POST /api/properties error:", error);
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
