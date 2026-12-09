import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Layers } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProductCatalogGrid } from "@/components/storefront/ProductCatalogGrid";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getAllProductsWithOptions, getHomePageContent } from "@/lib/cms/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Funeral & Memorial Stationery Catalogue",
  description:
    "Browse funeral Orders of Service, memorial bookmarks, invitation cards, thank-you cards, tribute photo boards, and condolence books printed in Glasgow.",
  path: "/products",
});

export default async function ProductsPage() {
  const [{ sections }, { products }, authContext] = await Promise.all([
    getHomePageContent(),
    getAllProductsWithOptions(),
    getCurrentAuthContext(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        announcement={sections.announcement}
        profile={authContext.profile}
      />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-stone">
            <Link href="/" className="hover:text-thistle-900">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-thistle-950">Funeral Stationery Catalogue</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
              Glasgow Print Studio
            </span>
            <h1 className="font-serif text-4xl font-semibold text-thistle-950 sm:text-5xl">
              Funeral & Memorial Stationery
            </h1>
            <p className="text-base leading-relaxed text-stone">
              Select any format below to configure quantity, luxury paper stock,
              and delivery options. Every order includes personal layout care and
              a free digital PDF proof before presses roll.
            </p>
          </div>

          <ProductCatalogGrid products={products} />

          <div className="grid gap-6 pt-4 md:grid-cols-3">
            <Link
              href="/info/paper-stock-guide"
              className="group rounded-2xl border border-thistle-900/10 bg-white p-6 transition-shadow hover:shadow-sm"
            >
              <Layers className="h-6 w-6 text-thistle-700" />
              <h2 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                Paper Stock & Finishing Guide
              </h2>
              <p className="mt-2 text-sm text-stone">
                Compare 300gsm Silk, 350gsm Warm Uncoated, and Ivory Hammered card
                stocks.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 group-hover:text-thistle-700">
                Read Paper Guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/info/turnaround-and-delivery"
              className="group rounded-2xl border border-thistle-900/10 bg-white p-6 transition-shadow hover:shadow-sm"
            >
              <Clock className="h-6 w-6 text-thistle-700" />
              <h2 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                24hr Glasgow Turnaround
              </h2>
              <p className="mt-2 text-sm text-stone">
                Same-day urgent options, studio collection, local parlour drop-off,
                and UK courier.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 group-hover:text-thistle-700">
                Delivery & Timings <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/guides"
              className="group rounded-2xl border border-thistle-900/10 bg-white p-6 transition-shadow hover:shadow-sm"
            >
              <BookOpen className="h-6 w-6 text-thistle-700" />
              <h2 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                Order of Service Guides
              </h2>
              <p className="mt-2 text-sm text-stone">
                Gentle checklists for wording, hymns, readings, and preparing
                family photographs.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 group-hover:text-thistle-700">
                Browse Helpful Guides <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
