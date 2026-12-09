import {
  DEFAULT_CMS_PAGES,
  DEFAULT_CMS_POSTS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SECTIONS,
} from "@/lib/cms/defaults";
import { publicEnv } from "@/lib/env";
import { sanitizeCmsHref } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CmsPage,
  CmsPost,
  Product,
  ProductOption,
  SiteSection,
} from "@/types/domain";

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
    cta_href: sanitizeCmsHref(row.cta_href ?? fallback?.cta_href),
    secondary_cta_label:
      row.secondary_cta_label ?? fallback?.secondary_cta_label ?? null,
    secondary_cta_href: sanitizeCmsHref(
      row.secondary_cta_href ?? fallback?.secondary_cta_href
    ),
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

function attachDefaultOptionsIfEmpty(product: Product): Product {
  if (product.options && product.options.length > 0) {
    return product;
  }
  const fallback = DEFAULT_PRODUCTS.find((item) => item.slug === product.slug);
  return {
    ...product,
    options: fallback?.options ?? [],
  };
}

export async function getAllProductsWithOptions(): Promise<{
  products: Product[];
  dataSource: "supabase" | "seed-defaults";
}> {
  if (!publicEnv.isSupabaseConfigured) {
    return { products: DEFAULT_PRODUCTS, dataSource: "seed-defaults" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { products: DEFAULT_PRODUCTS, dataSource: "seed-defaults" };
    }

    const [{ data: productRows, error: productError }, { data: optionRows }] =
      await Promise.all([
        supabase
          .from("products")
          .select(
            "id, slug, name, category, short_description, description, base_price_pence, turnaround_hours, badge, image_url, is_featured, is_active, sort_order"
          )
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("product_options")
          .select(
            "id, product_id, option_group, label, value, price_delta_pence, is_default, sort_order"
          )
          .order("sort_order", { ascending: true }),
      ]);

    if (productError || !Array.isArray(productRows) || productRows.length === 0) {
      return { products: DEFAULT_PRODUCTS, dataSource: "seed-defaults" };
    }

    const optionsByProduct = new Map<string, ProductOption[]>();
    if (Array.isArray(optionRows)) {
      for (const opt of optionRows as ProductOption[]) {
        const list = optionsByProduct.get(opt.product_id) ?? [];
        list.push(opt);
        optionsByProduct.set(opt.product_id, list);
      }
    }

    const merged = (productRows as Product[]).map((product) =>
      attachDefaultOptionsIfEmpty({
        ...product,
        options: optionsByProduct.get(product.id) ?? [],
      })
    );

    return { products: merged, dataSource: "supabase" };
  } catch {
    return { products: DEFAULT_PRODUCTS, dataSource: "seed-defaults" };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { products } = await getAllProductsWithOptions();
  return products.find((product) => product.slug === slug) ?? null;
}

export async function getPublishedPages(): Promise<CmsPage[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return DEFAULT_CMS_PAGES;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_CMS_PAGES;

    const { data, error } = await supabase
      .from("pages")
      .select(
        "id, slug, title, excerpt, content_md, meta_title, meta_description, is_published, updated_at"
      )
      .eq("is_published", true)
      .order("title", { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      return DEFAULT_CMS_PAGES;
    }

    return data as CmsPage[];
  } catch {
    return DEFAULT_CMS_PAGES;
  }
}

export async function getPublishedPageBySlug(
  slug: string
): Promise<CmsPage | null> {
  const pages = await getPublishedPages();
  return pages.find((page) => page.slug === slug) ?? null;
}

export async function getPublishedPosts(): Promise<CmsPost[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return DEFAULT_CMS_POSTS;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_CMS_POSTS;

    const { data, error } = await supabase
      .from("posts")
      .select(
        "id, slug, title, excerpt, content_md, cover_image_url, is_published, published_at, updated_at"
      )
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error || !Array.isArray(data) || data.length === 0) {
      return DEFAULT_CMS_POSTS;
    }

    return data as CmsPost[];
  } catch {
    return DEFAULT_CMS_POSTS;
  }
}

export async function getPublishedPostBySlug(
  slug: string
): Promise<CmsPost | null> {
  const posts = await getPublishedPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}
