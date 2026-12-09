import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { RichMarkdown } from "@/components/cms/RichMarkdown";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import {
  getHomePageContent,
  getPublishedPageBySlug,
  getPublishedPages,
} from "@/lib/cms/queries";
import {
  buildInfoPageJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface InfoPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: InfoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);

  if (!page) {
    return buildPageMetadata({
      title: "Information Page Not Found",
      path: `/info/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: page.meta_title || page.title,
    description: page.meta_description || page.excerpt,
    path: `/info/${page.slug}`,
  });
}

export default async function InfoPage({ params }: InfoPageProps) {
  const { slug } = await params;
  const [{ sections }, page, allPages, authContext] = await Promise.all([
    getHomePageContent(),
    getPublishedPageBySlug(slug),
    getPublishedPages(),
    getCurrentAuthContext(),
  ]);

  if (!page) {
    notFound();
  }

  const jsonLd = buildInfoPageJsonLd(page);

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
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-stone">
            <Link href="/" className="hover:text-thistle-900">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-thistle-950">{page.title}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-12">
            <article className="rounded-2xl border border-thistle-900/10 bg-white p-7 shadow-xs sm:p-10 lg:col-span-8">
              <h1 className="font-serif text-4xl font-semibold text-thistle-950 sm:text-5xl">
                {page.title}
              </h1>
              {page.excerpt ? (
                <p className="mt-3 border-b border-thistle-900/10 pb-6 text-base leading-relaxed text-stone">
                  {page.excerpt}
                </p>
              ) : null}
              <div className="pt-6">
                <RichMarkdown content={page.content_md} />
              </div>
            </article>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-thistle-900/10 bg-white p-6">
                <h2 className="font-serif text-xl font-semibold text-thistle-950">
                  Studio Information
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {allPages.map((entry) => (
                    <li key={entry.slug}>
                      <Link
                        href={`/info/${entry.slug}`}
                        className={`block rounded-lg px-3 py-2 transition-colors ${
                          entry.slug === page.slug
                            ? "bg-thistle-100 font-semibold text-thistle-950"
                            : "text-stone hover:bg-thistle-50 hover:text-thistle-900"
                        }`}
                      >
                        {entry.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-thistle-900/15 bg-thistle-950 p-6 text-white">
                <h2 className="font-serif text-2xl font-semibold">
                  Ready to Begin?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-thistle-100/85">
                  Configure your stationery format and review a free digital PDF
                  proof before printing starts.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href="/products"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-thistle-950 hover:bg-thistle-50"
                  >
                    Browse Stationery <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/account"
                    className="inline-flex items-center justify-center rounded-xl border border-white/25 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Open Client Portal
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
