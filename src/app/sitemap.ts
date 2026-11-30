import type { MetadataRoute } from "next";
import { getAllProperties } from "@/lib/propertyStore";
import { getAllBlogs, BLOG_CATEGORIES } from "@/data/blogs";
import { getAllLocations } from "@/data/locations";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.aastharealatorshomes.com";
  const buildDate = new Date("2026-11-28T00:00:00.000Z");
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: buildDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/properties`,
      lastModified: buildDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare`,
      lastModified: buildDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date("2026-11-28T00:00:00.000Z"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: buildDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/locations`,
      lastModified: buildDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: buildDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const locations = getAllLocations();
  const locationRoutes: MetadataRoute.Sitemap = locations.map((loc) => ({
    url: `${baseUrl}/locations/${loc.slug}`,
    lastModified: buildDate,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const properties = getAllProperties();
  const propertyRoutes: MetadataRoute.Sitemap = properties.map((p) => ({
    url: `${baseUrl}/properties/${p.slug}`,
    lastModified: new Date(p.updatedAt || p.createdAt || "2026-11-28T00:00:00.000Z"),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = BLOG_CATEGORIES.map((cat) => ({
    url: `${baseUrl}/blog/category/${cat.slug}`,
    lastModified: new Date("2026-11-28T00:00:00.000Z"),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = getAllBlogs().map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: new Date(b.dateModified || b.datePublished || "2026-11-28T00:00:00.000Z"),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...locationRoutes, ...propertyRoutes, ...categoryRoutes, ...blogRoutes];
}
