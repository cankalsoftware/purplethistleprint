import type { Metadata } from "next";
import { publicEnv } from "@/lib/env";
import type { CmsPage, CmsPost, Product, SiteSection } from "@/types/domain";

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
export const SEO_CONTACT_EMAIL = "sales@purplethistleprint.com";
export const SEO_CONTACT_PHONE = "07770 677150";
export const SEO_CONTACT_TELEPHONE_E164 = "+447770677150";

export interface PublicRouteEntry {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}

export const PUBLIC_CANONICAL_ROUTES: readonly PublicRouteEntry[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/products", changeFrequency: "weekly", priority: 0.9 },
  {
    path: "/products/funeral-order-of-service-8pp",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    path: "/products/funeral-invitation-cards",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    path: "/products/memorial-keepsake-bookmarks",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    path: "/products/funeral-thank-you-cards",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    path: "/products/tribute-photo-easel-board",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    path: "/products/memory-condolence-book",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  { path: "/info/about-us", changeFrequency: "monthly", priority: 0.8 },
  {
    path: "/info/turnaround-and-delivery",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    path: "/info/paper-stock-guide",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  { path: "/guides", changeFrequency: "weekly", priority: 0.8 },
  {
    path: "/guides/what-to-include-in-a-funeral-order-of-service",
    changeFrequency: "monthly",
    priority: 0.75,
  },
  {
    path: "/guides/preparing-family-photos-for-memorial-printing",
    changeFrequency: "monthly",
    priority: 0.75,
  },
  { path: "/legal", changeFrequency: "monthly", priority: 0.5 },
  { path: "/legal/terms", changeFrequency: "monthly", priority: 0.4 },
  { path: "/legal/privacy", changeFrequency: "monthly", priority: 0.5 },
  { path: "/legal/cookies", changeFrequency: "monthly", priority: 0.4 },
  { path: "/legal/acceptable-use", changeFrequency: "monthly", priority: 0.4 },
  {
    path: "/legal/artwork-and-copyright",
    changeFrequency: "monthly",
    priority: 0.4,
  },
  {
    path: "/legal/returns-and-refunds",
    changeFrequency: "monthly",
    priority: 0.4,
  },
  { path: "/legal/data-retention", changeFrequency: "monthly", priority: 0.4 },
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
      description: `${product.short_description} Call for current pricing update.`,
      priceCurrency: "GBP",
      category: product.category,
      availability: "https://schema.org/InStock",
      url: `${SEO_SITE_URL}/products/${product.slug}`,
    }));

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "LocalBusiness",
      "@id": organizationId,
      name: SEO_SITE_NAME,
      url: SEO_SITE_URL,
      email: SEO_CONTACT_EMAIL,
      telephone: SEO_CONTACT_TELEPHONE_E164,
      description: SEO_DEFAULT_DESCRIPTION,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bearsden, Glasgow",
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

export function buildProductJsonLd(product: Product) {
  const productUrl = buildCanonicalUrl(`/products/${product.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        category: product.category,
        description: product.description || product.short_description,
        url: productUrl,
        brand: {
          "@type": "Brand",
          name: SEO_SITE_NAME,
        },
        offers: {
          "@type": "Offer",
          description: "Pricing: Call for update or email sales@purplethistleprint.com",
          priceCurrency: "GBP",
          availability: "https://schema.org/InStock",
          url: productUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: buildCanonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Stationery",
            item: buildCanonicalUrl("/products"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: productUrl,
          },
        ],
      },
    ],
  };
}

export function buildInfoPageJsonLd(page: CmsPage) {
  const pageUrl = buildCanonicalUrl(`/info/${page.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: page.title,
        description: page.meta_description || page.excerpt || SEO_DEFAULT_DESCRIPTION,
        url: pageUrl,
        inLanguage: "en-GB",
        isPartOf: { "@id": `${SEO_SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: buildCanonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: page.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildArticleJsonLd(post: CmsPost) {
  const postUrl = buildCanonicalUrl(`/guides/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.title,
        description: post.excerpt || SEO_DEFAULT_DESCRIPTION,
        url: postUrl,
        inLanguage: "en-GB",
        ...(post.published_at ? { datePublished: post.published_at } : {}),
        ...(post.updated_at ? { dateModified: post.updated_at } : {}),
        publisher: {
          "@type": "Organization",
          name: SEO_SITE_NAME,
          url: SEO_SITE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: buildCanonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Guides",
            item: buildCanonicalUrl("/guides"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: postUrl,
          },
        ],
      },
    ],
  };
}
