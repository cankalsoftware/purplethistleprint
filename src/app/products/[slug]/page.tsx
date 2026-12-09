import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, FileCheck2, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProductConfigurator } from "@/components/storefront/ProductConfigurator";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { formatGbpFromPence } from "@/lib/cms/defaults";
import {
  getAllProductsWithOptions,
  getHomePageContent,
  getProductBySlug,
} from "@/lib/cms/queries";
import {
  buildPageMetadata,
  buildProductJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return buildPageMetadata({
      title: "Stationery Item Not Found",
      path: `/products/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: product.name,
    description: product.short_description,
    path: `/products/${product.slug}`,
  });
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  const [{ sections }, { products }, product, authContext] = await Promise.all([
    getHomePageContent(),
    getAllProductsWithOptions(),
    getProductBySlug(slug),
    getCurrentAuthContext(),
  ]);

  if (!product) {
    notFound();
  }

  const relatedProducts = products
    .filter((item) => item.slug !== product.slug)
    .slice(0, 3);
  const jsonLd = buildProductJsonLd(product);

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

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-stone">
            <Link href="/" className="hover:text-thistle-900">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/products" className="hover:text-thistle-900">
              Stationery
            </Link>
            <span className="mx-2">/</span>
            <span className="text-thistle-950">{product.name}</span>
          </nav>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
                {product.category}
              </span>
              {product.badge ? (
                <span className="rounded-full bg-thistle-100 px-3 py-0.5 text-xs font-semibold text-thistle-900">
                  {product.badge}
                </span>
              ) : null}
            </div>

            <h1 className="font-serif text-4xl font-semibold text-thistle-950 sm:text-5xl">
              {product.name}
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-stone">
              {product.description || product.short_description}
            </p>

            <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-thistle-900">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 border border-thistle-900/10">
                <Clock className="h-4 w-4 text-thistle-700" />
                {product.turnaround_hours}hr turnaround after proof approval
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 border border-thistle-900/10">
                <FileCheck2 className="h-4 w-4 text-thistle-700" />
                Free digital PDF proof included
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 border border-thistle-900/10">
                <ShieldCheck className="h-4 w-4 text-thistle-700" />
                Pay by card or pay on proof approval
              </span>
            </div>
          </div>

          <ProductConfigurator product={product} />

          {relatedProducts.length > 0 ? (
            <section className="border-t border-thistle-900/10 pt-12">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                  Other Funeral & Memorial Stationery
                </h2>
                <Link
                  href="/products"
                  className="text-sm font-semibold text-thistle-900 hover:text-thistle-700"
                >
                  View all →
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedProducts.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-thistle-900/10 bg-white p-6"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                        {item.category}
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-semibold text-thistle-950">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm text-stone">
                        {item.short_description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-thistle-900/10 pt-4">
                      <span className="text-sm font-bold text-thistle-950">
                        From {formatGbpFromPence(item.base_price_pence)}
                      </span>
                      <Link
                        href={`/products/${item.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
                      >
                        Configure <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
