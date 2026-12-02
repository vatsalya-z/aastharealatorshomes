import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { FloatingContactWidget } from "@/components/FloatingContactWidget";
import { FloatingCompareBar } from "@/components/FloatingCompareBar";
import { MobileStickyBottomBar } from "@/components/MobileStickyBottomBar";
import { ScrollAnimationObserver } from "@/components/ScrollAnimationObserver";
import { AnalyticsTracker } from "@/components/seo/AnalyticsTracker";
import { CompareProvider } from "@/context/CompareContext";
import {
  getOrganizationSchema,
  getLocalBusinessSchema,
  getWebSiteSchema,
  getRealEstateServiceSchema,
} from "@/lib/seo/schema";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F2A4A",
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aastharealatorshomes.com"),
  title: "Aastha Realators Homes | Find Your Dream Property",
  description:
    "Explore residential properties and real estate opportunities with Aastha Realators Homes. Discover suitable homes and make confident property decisions.",
  keywords: [
    "Aastha Realators Homes",
    "Aastha Realators",
    "NCR Real Estate",
    "Noida Expressway Properties",
    "Greater Noida West Apartments",
    "Yamuna Expressway Projects",
    "Ghaziabad Residential Properties",
    "Compare NCR Properties",
    "RERA Verified Projects",
  ],
  authors: [{ name: "Aastha Realators Homes" }],
  creator: "Aastha Realators Homes",
  publisher: "Aastha Realators Homes",
  alternates: {
    canonical: "https://www.aastharealatorshomes.com",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/logo-icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Aastha Realators Homes | Find Your Dream Property",
    description:
      "Explore residential properties and real estate opportunities with Aastha Realators Homes. Discover suitable homes and make confident property decisions.",
    url: "https://www.aastharealatorshomes.com",
    siteName: "Aastha Realators Homes",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/hero-main.jpg",
        width: 1600,
        height: 900,
        alt: "Aastha Realators Homes — Luxury modern residential developments across Delhi NCR",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aastha Realators Homes | Find Your Dream Property",
    description:
      "Explore residential properties and real estate opportunities with Aastha Realators Homes. Discover suitable homes and make confident property decisions.",
    images: ["/images/hero-main.jpg"],
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GSC_VERIFICATION ||
      "RxyczX8INwZT0FbyZHVoGInK4wZoX9Df-sO4Cku03gs",
    other: {
      ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION }
        : {}),
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    getOrganizationSchema(),
    ...getLocalBusinessSchema(),
    getWebSiteSchema(),
    getRealEstateServiceSchema(),
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
        <noscript>
          <style>{`
            .reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-zoom, .reveal-fade, .reveal-image, .card-grid-reveal > .card, .compare-row-reveal, .gold-accent-line {
              opacity: 1 !important;
              transform: none !important;
            }
          `}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground pb-[calc(68px+env(safe-area-inset-bottom,0px))] md:pb-0">
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-N9RD5ZV4"
          strategy="afterInteractive"
        />
        <Script id="gtm-gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <AnalyticsTracker />
        <CompareProvider>
          {children}
          <FloatingCompareBar />
          <FloatingContactWidget />
          <MobileStickyBottomBar />
          <ScrollAnimationObserver />
        </CompareProvider>
      </body>
    </html>
  );
}
