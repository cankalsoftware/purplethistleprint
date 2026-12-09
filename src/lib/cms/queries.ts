import { DEFAULT_PRODUCTS, DEFAULT_SITE_SECTIONS } from "@/lib/cms/defaults";
import { publicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Product, SiteSection } from "@/types/domain";

export interface HomePageContent {
  sections: Record<string, SiteSection>;
  products: Product[];
  dataSource: "supabase" | "seed-defaults";
}

function normalizeSection(row: Partial<SiteSection> & { section_key: string }): SiteSection {
  const fallback = DEFAULT_SITE_SECTIONS[row.section_key];
  return {
    section_key: row.section_key,
    page_slug: row.page_slug ?? fallback?.page_slug ?? "home",
    title: row.title ?? fallback?.title ?? row.section_key,
    heading: row.heading ?? fallback?.heading ?? "",
    subheading: row.subheading ?? fallback?.subheading ?? "",
    body_json:
      row.body_json && typeof row.body_json === "object" && !Array.isArray(row.body_json)
        ? row.body_json
        : fallback?.body_json ?? {},
    cta_label: row.cta_label ?? fallback?.cta_label ?? null,
    cta_href: row.cta_href ?? fallback?.cta_href ?? null,
    secondary_cta_label:
      row.secondary_cta_label ?? fallback?.secondary_cta_label ?? null,
    secondary_cta_href:
      row.secondary_cta_href ?? fallback?.secondary_cta_href ?? null,
    media_urls: Array.isArray(row.media_urls)
      ? row.media_urls
      : fallback?.media_urls ?? [],
    sort_order: row.sort_order ?? fallback?.sort_order ?? 0,
    is_visible: row.is_visible ?? fallback?.is_visible ?? true,
    updated_at: row.updated_at,
  };
}

/**
 * Fetches CMS site_sections + active featured products from Supabase when
 * configured, seamlessly falling back to DEFAULT_SITE_SECTIONS / DEFAULT_PRODUCTS.
 */
export async function getHomePageContent(): Promise<HomePageContent> {
  const sections: Record<string, SiteSection> = { ...DEFAULT_SITE_SECTIONS };

  if (!publicEnv.isSupabaseConfigured) {
    return {
      sections,
      products: DEFAULT_PRODUCTS,
      dataSource: "seed-defaults",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        sections,
        products: DEFAULT_PRODUCTS,
        dataSource: "seed-defaults",
      };
    }

    const [{ data: sectionRows, error: sectionsError }, { data: productRows, error: productsError }] =
      await Promise.all([
        supabase
          .from("site_sections")
          .select(
            "section_key, page_slug, title, heading, subheading, body_json, cta_label, cta_href, secondary_cta_label, secondary_cta_href, media_urls, sort_order, is_visible, updated_at"
          )
          .eq("page_slug", "home")
          .order("sort_order", { ascending: true }),
        supabase
          .from("products")
          .select(
            "id, slug, name, category, short_description, description, base_price_pence, turnaround_hours, badge, image_url, is_featured, is_active, sort_order"
          )
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

    if (sectionsError || productsError) {
      return {
        sections,
        products: DEFAULT_PRODUCTS,
        dataSource: "seed-defaults",
      };
    }

    if (Array.isArray(sectionRows) && sectionRows.length > 0) {
      for (const row of sectionRows) {
        if (row && typeof row.section_key === "string") {
          sections[row.section_key] = normalizeSection(
            row as Partial<SiteSection> & { section_key: string }
          );
        }
      }
    }

    const products =
      Array.isArray(productRows) && productRows.length > 0
        ? (productRows as Product[])
        : DEFAULT_PRODUCTS;

    return {
      sections,
      products,
      dataSource:
        Array.isArray(sectionRows) && sectionRows.length > 0
          ? "supabase"
          : "seed-defaults",
    };
  } catch {
    return {
      sections,
      products: DEFAULT_PRODUCTS,
      dataSource: "seed-defaults",
    };
  }
}
