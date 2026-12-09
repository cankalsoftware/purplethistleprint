import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HomePageSections } from "@/components/storefront/HomePageSections";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getHomePageContent } from "@/lib/cms/queries";
import {
  buildHomeJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  path: "/",
});

export default async function HomePage() {
  const [{ sections, products, dataSource }, authContext] = await Promise.all([
    getHomePageContent(),
    getCurrentAuthContext(),
  ]);

  const jsonLd = buildHomeJsonLd({ sections, products });

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <SiteHeader
        announcement={sections.announcement}
        profile={authContext.profile}
      />
      <HomePageSections
        sections={sections}
        products={products}
        dataSource={dataSource}
        profile={authContext.profile}
      />
      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
