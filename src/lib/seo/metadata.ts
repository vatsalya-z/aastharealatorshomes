import type { Metadata } from "next";
import { getCanonicalUrl, SITE_URL } from "./canonical";

export interface MetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
}

export function buildPageMetadata(opts: MetadataOptions): Metadata {
  const canonical = getCanonicalUrl(opts.path);
  const ogImageUrl = opts.ogImage
    ? opts.ogImage.startsWith("http")
      ? opts.ogImage
      : `${SITE_URL}${opts.ogImage}`
    : `${SITE_URL}/images/hero-main.jpg`;

  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: canonical,
      siteName: "Aastha Realators Homes",
      type: opts.ogType || "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: opts.title,
        },
      ],
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [ogImageUrl],
    },
    robots: opts.noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}
