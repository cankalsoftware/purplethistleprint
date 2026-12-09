import type { Metadata } from "next";
import {
  SEO_DEFAULT_DESCRIPTION,
  SEO_SITE_NAME,
  SEO_SITE_URL,
  buildCanonicalUrl,
} from "@/lib/seo";
import { CookieConsentBanner } from "@/components/legal/CookieConsentBanner";
import { GoogleAnalyticsLoader } from "@/components/legal/GoogleAnalyticsLoader";
import { publicEnv } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${SEO_SITE_NAME} | Funeral & Memorial Stationery Printing in Glasgow`,
    template: `%s | ${SEO_SITE_NAME}`,
  },
  description: SEO_DEFAULT_DESCRIPTION,
  metadataBase: new URL(SEO_SITE_URL),
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
  openGraph: {
    title: `${SEO_SITE_NAME} | Funeral & Memorial Stationery Printing in Glasgow`,
    description: SEO_DEFAULT_DESCRIPTION,
    url: buildCanonicalUrl("/"),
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
    title: `${SEO_SITE_NAME} | Funeral & Memorial Stationery Printing in Glasgow`,
    description: SEO_DEFAULT_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  ...(publicEnv.googleSiteVerification
    ? {
        verification: {
          google: publicEnv.googleSiteVerification,
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB">
      <head>
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="LLMs.txt"
        />
      </head>
      <body className="min-h-screen bg-parchment text-ink antialiased">
        {children}
        <CookieConsentBanner />
        <GoogleAnalyticsLoader />
      </body>
    </html>
  );
}
