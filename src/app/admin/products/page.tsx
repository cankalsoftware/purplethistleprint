import Link from "next/link";
import { AlertCircle, CheckCircle2, ExternalLink, Save } from "lucide-react";
import { upsertProductAction } from "@/app/admin/actions";
import { getAdminProducts } from "@/lib/admin/queries";

interface AdminProductsPageProps {
  searchParams: Promise<{
    slug?: string;
    saved?: string;
    error?: string;
  }>;
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const [params, products] = await Promise.all([
    searchParams,
    getAdminProducts(),
  ]);

  const selectedProduct =
    products.find((p) => p.slug === params.slug) ??
    (params.slug === "new" ? null : products[0] ?? null);

  return (
    <div className="space-y-6">
      {params.saved === "product" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Stationery product saved to catalogue.</span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      <div className="rounded-xl border border-thistle-700/20 bg-thistle-50 p-4 text-xs text-thistle-950">
        Public storefront pages currently display <strong>Call for update</strong>{" "}
        instead of numeric pricing. Internal base pence remain stored safely for
        when you decide to enable live checkout totals.
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="rounded-2xl border border-thistle-900/10 bg-white p-4 space-y-2 lg:col-span-4">
          <div className="flex items-center justify-between px-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
              Stationery Products ({products.length})
            </p>
            <Link
              href="/admin/products?slug=new"
              className="text-xs font-semibold text-thistle-900 hover:underline"
            >
              + New Product
            </Link>
          </div>
          <ul className="space-y-1">
            {products.map((product) => {
              const selected = selectedProduct?.slug === product.slug;
              return (
                <li key={product.slug}>
                  <Link
                    href={`/admin/products?slug=${encodeURIComponent(product.slug)}`}
                    className={`block rounded-xl px-3 py-2.5 text-sm ${
                      selected
                        ? "bg-thistle-900 font-semibold text-white"
                        : "text-ink hover:bg-thistle-50"
                    }`}
                  >
                    <span className="block">{product.name}</span>
                    <span
                      className={`text-[11px] ${
                        selected ? "text-thistle-100" : "text-stone"
                      }`}
                    >
                      {product.category} · {product.is_active ? "Active" : "Hidden"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>

        <form
          key={selectedProduct?.slug ?? "new-product"}
          action={upsertProductAction}
          className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-thistle-900/10 pb-3">
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              {selectedProduct
                ? `Edit: ${selectedProduct.name}`
                : "Add Stationery Product"}
            </h2>
            {selectedProduct ? (
              <Link
                href={`/products/${selectedProduct.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 hover:underline"
              >
                View Product <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Product Name *
              </label>
              <input
                name="name"
                type="text"
                required
                defaultValue={selectedProduct?.name ?? ""}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                URL Slug *
              </label>
              <input
                name="slug"
                type="text"
                required
                defaultValue={selectedProduct?.slug ?? ""}
                placeholder="funeral-order-of-service-8pp"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Category *
              </label>
              <input
                name="category"
                type="text"
                required
                defaultValue={selectedProduct?.category ?? "Orders of Service"}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Badge (optional)
              </label>
              <input
                name="badge"
                type="text"
                defaultValue={selectedProduct?.badge ?? ""}
                placeholder="e.g. Most Requested"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Turnaround Hours *
              </label>
              <input
                name="turnaroundHours"
                type="number"
                min={1}
                required
                defaultValue={selectedProduct?.turnaround_hours ?? 24}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Sort Order
              </label>
              <input
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={selectedProduct?.sort_order ?? 50}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              />
            </div>
          </div>

          <input
            type="hidden"
            name="basePricePence"
            value={selectedProduct?.base_price_pence ?? 0}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Short Description *
            </label>
            <textarea
              name="shortDescription"
              rows={2}
              required
              defaultValue={selectedProduct?.short_description ?? ""}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Full Description
            </label>
            <textarea
              name="description"
              rows={4}
              defaultValue={selectedProduct?.description ?? ""}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-thistle-900/10 pt-4">
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={selectedProduct?.is_featured ?? true}
                  className="h-4 w-4 rounded"
                />
                Featured on Homepage
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={selectedProduct?.is_active ?? true}
                  className="h-4 w-4 rounded"
                />
                Active in Catalogue
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
            >
              <Save className="h-4 w-4" />
              Save Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
