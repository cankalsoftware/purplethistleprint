import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { RichMarkdown } from "@/components/cms/RichMarkdown";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getHomePageContent, getPublishedPostBySlug } from "@/lib/cms/queries";
import {
  buildArticleJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface GuideDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: GuideDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return buildPageMetadata({
      title: "Guide Not Found",
      path: `/guides/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/guides/${post.slug}`,
  });
}

export default async function GuideDetailPage({ params }: GuideDetailPageProps) {
  const { slug } = await params;
  const [{ sections }, post, authContext] = await Promise.all([
    getHomePageContent(),
    getPublishedPostBySlug(slug),
    getCurrentAuthContext(),
  ]);

  if (!post) {
    notFound();
  }

  const jsonLd = buildArticleJsonLd(post);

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
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-stone">
            <Link href="/" className="hover:text-thistle-900">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/guides" className="hover:text-thistle-900">
              Guides
            </Link>
            <span className="mx-2">/</span>
            <span className="text-thistle-950">{post.title}</span>
          </nav>

          <article className="rounded-2xl border border-thistle-900/10 bg-white p-7 shadow-xs sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
              Bereavement Stationery Guide
            </span>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-thistle-950 sm:text-5xl">
              {post.title}
            </h1>
            {post.excerpt ? (
              <p className="mt-3 border-b border-thistle-900/10 pb-6 text-base leading-relaxed text-stone">
                {post.excerpt}
              </p>
            ) : null}

            <div className="pt-6">
              <RichMarkdown content={post.content_md} />
            </div>
          </article>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6">
            <Link
              href="/guides"
              className="inline-flex items-center gap-2 text-sm font-semibold text-thistle-900 hover:text-thistle-700"
            >
              <ArrowLeft className="h-4 w-4" />
              All Stationery Guides
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
            >
              Configure Funeral Stationery
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
