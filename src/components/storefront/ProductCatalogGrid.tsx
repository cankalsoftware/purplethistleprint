"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, SlidersHorizontal } from "lucide-react";
import { formatGbpFromPence } from "@/lib/cms/defaults";
import type { Product } from "@/types/domain";

interface ProductCatalogGridProps {
  products: Product[];
}

export function ProductCatalogGrid({ products }: ProductCatalogGridProps) {
  const categories = useMemo(() => {
    const distinct = Array.from(new Set(products.map((p) => p.category)));
    return ["All Stationery", ...distinct];
  }, [products]);

  const [selectedCategory, setSelectedCategory] = useState("All Stationery");

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All Stationery") {
      return products;
    }
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Filter stationery by category"
        className="flex flex-wrap items-center gap-2"
      >
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-thistle-900 text-white shadow-xs"
                  : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50 hover:text-thistle-950"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => {
          const optionGroups = Array.from(
            new Set((product.options ?? []).map((opt) => opt.option_group))
          );

          return (
            <article
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-thistle-900/10 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                    {product.category}
                  </span>
                  {product.badge ? (
                    <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                      {product.badge}
                    </span>
                  ) : null}
                </div>

                <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                  <Link
                    href={`/products/${product.slug}`}
                    className="hover:text-thistle-700"
                  >
                    {product.name}
                  </Link>
                </h2>

                <p className="text-sm leading-relaxed text-stone">
                  {product.short_description}
                </p>

                {optionGroups.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {optionGroups.map((group) => (
                      <span
                        key={group}
                        className="rounded-md bg-parchment px-2 py-0.5 text-[11px] font-medium text-stone"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-6 space-y-4 border-t border-thistle-900/10 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-stone">Starting from</p>
                    <p className="text-xl font-bold text-thistle-950">
                      {formatGbpFromPence(product.base_price_pence)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-thistle-50 px-2.5 py-1 text-xs font-medium text-thistle-900">
                    <Clock className="h-3.5 w-3.5 text-thistle-700" />
                    {product.turnaround_hours}hr print
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-thistle-950"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Configure & Price
                  </Link>
                  <Link
                    href={`/account?product=${encodeURIComponent(product.slug)}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-thistle-900/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-thistle-950 transition-colors hover:bg-thistle-50"
                  >
                    Order
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
