import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getHomePageContent, getPublishedPosts } from "@/lib/cms/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Bereavement Stationery Guides",
  description:
    "Calm, practical guides for planning a Funeral Order of Service, choosing readings, and preparing family photographs for memorial printing.",
  path: "/guides",
});

export default async function GuidesIndexPage() {
  const [{ sections }, posts, authContext] = await Promise.all([
    getHomePageContent(),
    getPublishedPosts(),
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
            <span className="text-thistle-950">Bereavement Guides</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
              Helpful Guidance
            </span>
            <h1 className="font-serif text-4xl font-semibold text-thistle-950 sm:text-5xl">
              Memorial Stationery Guides
            </h1>
            <p className="text-base leading-relaxed text-stone">
              Clear, unhurried checklists to help families and funeral directors
              prepare wording, hymns, and cherished photographs for print.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-2xl border border-thistle-900/10 bg-white p-7 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
                    <BookOpen className="h-4 w-4" />
                    <span>Studio Guide</span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                    <Link
                      href={`/guides/${post.slug}`}
                      className="hover:text-thistle-700"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-sm leading-relaxed text-stone">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 border-t border-thistle-900/10 pt-4">
                  <Link
                    href={`/guides/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-thistle-900 hover:text-thistle-700"
                  >
                    Read Guide <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
