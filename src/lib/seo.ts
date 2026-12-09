import type { Metadata } from "next";
import { publicEnv } from "@/lib/env";
import type { Product, SiteSection } from "@/types/domain";

export const PRODUCTION_SITE_URL = "https://purplethistleprint.com";

function resolveSeoSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) {
    return PRODUCTION_SITE_URL;
  }

  try {
    const parsed = new URL(configured);
    const isLocalhost =
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "::1";
    if (parsed.protocol === "https:" && !isLocalhost) {
      return configured.replace(/\/+$/, "");
    }
  } catch {
    // Fall back to canonical production URL when env value is invalid.
  }

  return PRODUCTION_SITE_URL;
}

export const SEO_SITE_URL = resolveSeoSiteUrl();
export const SEO_SITE_NAME = publicEnv.siteName;
export const SEO_DEFAULT_DESCRIPTION =
  "Compassionate funeral Orders of Service, memorial keepsake cards, and funeral invitation printing in Glasgow with free digital PDF proofing and 24-hour turnaround.";
export const SEO_CONTACT_EMAIL = "orders@purplethistleprint.com";

export interface PublicRouteEntry {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}

export const PUBLIC_CANONICAL_ROUTES: readonly PublicRouteEntry[] = [
  {
    path: "/",
    changeFrequency: "weekly",
    priority: 1.0,
  },
];

export function buildCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `${SEO_SITE_URL}/` : `${SEO_SITE_URL}${normalized}`;
}

export const INDEXNOW_URLS: string[] = PUBLIC_CANONICAL_ROUTES.map((route) =>
  buildCanonicalUrl(route.path)
);

interface BuildPageMetadataOptions {
  title?: string;
  description?: string;
  path: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description = SEO_DEFAULT_DESCRIPTION,
  path,
  noIndex = false,
}: BuildPageMetadataOptions): Metadata {
  const canonicalUrl = buildCanonicalUrl(path);
  const fullTitle = title
    ? `${title} | ${SEO_SITE_NAME}`
    : `${SEO_SITE_NAME} | Funeral & Memorial Stationery Printing in Glasgow`;

  return {
    title: title ?? fullTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SEO_SITE_NAME,
      locale: "en_GB",
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${SEO_SITE_NAME} — Funeral & Memorial Stationery Printing in Glasgow`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

interface BuildHomeJsonLdInput {
  sections: Record<string, SiteSection>;
  products: Product[];
}

export function buildHomeJsonLd({ sections, products }: BuildHomeJsonLdInput) {
  const organizationId = `${SEO_SITE_URL}/#organization`;
  const websiteId = `${SEO_SITE_URL}/#website`;
  const webpageId = `${SEO_SITE_URL}/#webpage`;

  const glasgowBody = (sections.glasgow_service?.body_json ?? {}) as Record<
    string,
    unknown
  >;
  const areas = Array.isArray(glasgowBody.areas)
    ? glasgowBody.areas.filter(
        (area): area is string => typeof area === "string" && area.trim().length > 0
      )
    : [
        "Bearsden & Milngavie",
        "Glasgow City & West End",
        "Southside & East Renfrewshire",
        "Paisley, Clydebank & Lanarkshire",
      ];

  const howToStepsRaw = Array.isArray(
    (sections.how_it_works?.body_json as Record<string, unknown> | undefined)?.steps
  )
    ? ((sections.how_it_works.body_json as Record<string, unknown>).steps as Array<{
        step?: string;
        title?: string;
        description?: string;
      }>)
    : [];

  const faqItemsRaw = Array.isArray(
    (sections.faq?.body_json as Record<string, unknown> | undefined)?.items
  )
    ? ((sections.faq.body_json as Record<string, unknown>).items as Array<{
        question?: string;
        answer?: string;
      }>)
    : [];

  const offers = products
    .filter((product) => product.is_active)
    .map((product) => ({
      "@type": "Offer",
      name: product.name,
      description: product.short_description,
      price: (product.base_price_pence / 100).toFixed(2),
      priceCurrency: "GBP",
      category: product.category,
      availability: "https://schema.org/InStock",
      url: `${SEO_SITE_URL}/#products`,
    }));

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "LocalBusiness",
      "@id": organizationId,
      name: SEO_SITE_NAME,
      alternateName: "Purple Edge Graphics",
      url: SEO_SITE_URL,
      email: SEO_CONTACT_EMAIL,
      description: SEO_DEFAULT_DESCRIPTION,
      priceRange: "££",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Glasgow",
        addressRegion: "Scotland",
        addressCountry: "GB",
      },
      areaServed: areas.map((name) => ({
        "@type": "Place",
        name,
      })),
      ...(offers.length > 0
        ? {
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Funeral & Memorial Stationery Catalogue",
              itemListElement: offers,
            },
          }
        : {}),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: SEO_SITE_URL,
      name: SEO_SITE_NAME,
      inLanguage: "en-GB",
      publisher: { "@id": organizationId },
    },
    {
      "@type": "WebPage",
      "@id": webpageId,
      url: `${SEO_SITE_URL}/`,
      name: `${SEO_SITE_NAME} | Funeral & Memorial Stationery Printing in Glasgow`,
      description: SEO_DEFAULT_DESCRIPTION,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
      inLanguage: "en-GB",
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", "#products h2", "#faq h2"],
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SEO_SITE_URL}/`,
        },
      ],
    },
  ];

  const validHowToSteps = howToStepsRaw.filter(
    (step) =>
      typeof step.title === "string" &&
      step.title.trim().length > 0 &&
      typeof step.description === "string" &&
      step.description.trim().length > 0
  );

  if (validHowToSteps.length > 0) {
    graph.push({
      "@type": "HowTo",
      name:
        sections.how_it_works?.heading ||
        "How to Order Funeral & Memorial Stationery",
      description:
        sections.how_it_works?.subheading ||
        "Guided four-step ordering with free digital PDF proofing.",
      step: validHowToSteps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.description,
      })),
    });
  }

  const validFaqItems = faqItemsRaw.filter(
    (item) =>
      typeof item.question === "string" &&
      item.question.trim().length > 0 &&
      typeof item.answer === "string" &&
      item.answer.trim().length > 0
  );

  if (validFaqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: validFaqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
