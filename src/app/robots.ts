import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/"],
      },
      {
        userAgent: ["GPTBot", "Google-Extended", "PerplexityBot", "ClaudeBot", "Applebot-Extended"],
        allow: "/",
        disallow: ["/admin/", "/api/"],
      },
    ],
    sitemap: "https://www.aastharealatorshomes.com/sitemap.xml",
    host: "https://www.aastharealatorshomes.com",
  };
}
