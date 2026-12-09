import Link from "next/link";
import { AlertCircle, CheckCircle2, ExternalLink, Save } from "lucide-react";
import { upsertCmsPageAction, upsertCmsPostAction } from "@/app/admin/actions";
import { getAdminPagesAndPosts } from "@/lib/admin/queries";

interface AdminPagesProps {
  searchParams: Promise<{
    tab?: string;
    slug?: string;
    post?: string;
    saved?: string;
    error?: string;
  }>;
}

export default async function AdminPagesAndGuidesPage({
  searchParams,
}: AdminPagesProps) {
  const [params, { pages, posts }] = await Promise.all([
    searchParams,
    getAdminPagesAndPosts(),
  ]);

  const activeTab = params.tab === "posts" ? "posts" : "pages";
  const selectedPage =
    pages.find((p) => p.slug === params.slug) ??
    (params.slug === "new" ? null : pages[0] ?? null);
  const selectedPost =
    posts.find((p) => p.slug === params.post) ??
    (params.post === "new" ? null : posts[0] ?? null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin/pages?tab=pages"
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "pages"
              ? "bg-thistle-900 text-white"
              : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
          }`}
        >
          Info Pages ({pages.length})
        </Link>
        <Link
          href="/admin/pages?tab=posts"
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "posts"
              ? "bg-thistle-900 text-white"
              : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
          }`}
        >
          Bereavement Guides ({posts.length})
        </Link>
      </div>

      {params.saved ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            {params.saved === "post"
              ? "Bereavement guide saved and published."
              : "Information page saved."}
          </span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      {activeTab === "pages" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="rounded-2xl border border-thistle-900/10 bg-white p-4 space-y-2 lg:col-span-4">
            <div className="flex items-center justify-between px-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                CMS Info Pages
              </p>
              <Link
                href="/admin/pages?tab=pages&slug=new"
                className="text-xs font-semibold text-thistle-900 hover:underline"
              >
                + New Page
              </Link>
            </div>
            <ul className="space-y-1">
              {pages.map((page) => {
                const selected = selectedPage?.slug === page.slug;
                return (
                  <li key={page.slug}>
                    <Link
                      href={`/admin/pages?tab=pages&slug=${encodeURIComponent(page.slug)}`}
                      className={`block rounded-xl px-3 py-2.5 text-sm ${
                        selected
                          ? "bg-thistle-900 font-semibold text-white"
                          : "text-ink hover:bg-thistle-50"
                      }`}
                    >
                      {page.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>

          <form
            key={selectedPage?.slug ?? "new-page"}
            action={upsertCmsPageAction}
            className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-thistle-900/10 pb-3">
              <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                {selectedPage ? `Edit: ${selectedPage.title}` : "Create Info Page"}
              </h2>
              {selectedPage ? (
                <Link
                  href={`/info/${selectedPage.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 hover:underline"
                >
                  Preview <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  URL Slug *
                </label>
                <input
                  name="slug"
                  type="text"
                  required
                  defaultValue={selectedPage?.slug ?? ""}
                  placeholder="about-us"
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  Page Title *
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={selectedPage?.title ?? ""}
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Summary / Excerpt
              </label>
              <input
                name="excerpt"
                type="text"
                defaultValue={selectedPage?.excerpt ?? ""}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Content (Markdown) *
              </label>
              <textarea
                name="contentMd"
                rows={12}
                required
                defaultValue={selectedPage?.content_md ?? ""}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 p-3.5 font-mono text-xs text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  SEO Meta Title
                </label>
                <input
                  name="metaTitle"
                  type="text"
                  defaultValue={selectedPage?.meta_title ?? ""}
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  SEO Meta Description
                </label>
                <input
                  name="metaDescription"
                  type="text"
                  defaultValue={selectedPage?.meta_description ?? ""}
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-thistle-900/10 pt-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={selectedPage?.is_published ?? true}
                  className="h-4 w-4 rounded"
                />
                Published
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
              >
                <Save className="h-4 w-4" />
                Save Info Page
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="rounded-2xl border border-thistle-900/10 bg-white p-4 space-y-2 lg:col-span-4">
            <div className="flex items-center justify-between px-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                Bereavement Guides
              </p>
              <Link
                href="/admin/pages?tab=posts&post=new"
                className="text-xs font-semibold text-thistle-900 hover:underline"
              >
                + New Guide
              </Link>
            </div>
            <ul className="space-y-1">
              {posts.map((post) => {
                const selected = selectedPost?.slug === post.slug;
                return (
                  <li key={post.slug}>
                    <Link
                      href={`/admin/pages?tab=posts&post=${encodeURIComponent(post.slug)}`}
                      className={`block rounded-xl px-3 py-2.5 text-sm ${
                        selected
                          ? "bg-thistle-900 font-semibold text-white"
                          : "text-ink hover:bg-thistle-50"
                      }`}
                    >
                      {post.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>

          <form
            key={selectedPost?.slug ?? "new-post"}
            action={upsertCmsPostAction}
            className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-thistle-900/10 pb-3">
              <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                {selectedPost ? `Edit: ${selectedPost.title}` : "Create Bereavement Guide"}
              </h2>
              {selectedPost ? (
                <Link
                  href={`/guides/${selectedPost.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 hover:underline"
                >
                  Preview <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  URL Slug *
                </label>
                <input
                  name="slug"
                  type="text"
                  required
                  defaultValue={selectedPost?.slug ?? ""}
                  placeholder="order-of-service-guide"
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  Guide Title *
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={selectedPost?.title ?? ""}
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Summary / Excerpt
              </label>
              <input
                name="excerpt"
                type="text"
                defaultValue={selectedPost?.excerpt ?? ""}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Content (Markdown) *
              </label>
              <textarea
                name="contentMd"
                rows={12}
                required
                defaultValue={selectedPost?.content_md ?? ""}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 p-3.5 font-mono text-xs text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-thistle-900/10 pt-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={selectedPost?.is_published ?? true}
                  className="h-4 w-4 rounded"
                />
                Published
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
              >
                <Save className="h-4 w-4" />
                Save Guide
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
