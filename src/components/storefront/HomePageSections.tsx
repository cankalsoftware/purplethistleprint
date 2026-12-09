import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck,
  MapPin,
  MessageSquareHeart,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AdminPortalCard } from "@/components/storefront/AdminPortalCard";
import { FaqAccordion } from "@/components/storefront/FaqAccordion";
import { CALL_FOR_UPDATE_LABEL } from "@/lib/cms/defaults";
import { publicEnv } from "@/lib/env";
import { sanitizeCmsHref } from "@/lib/security";
import type { Product, SiteSection, UserProfile } from "@/types/domain";

interface HomePageSectionsProps {
  sections: Record<string, SiteSection>;
  products: Product[];
  dataSource: "supabase" | "seed-defaults";
  profile: UserProfile | null;
}

interface SectionEditLinkProps {
  sectionKey: string;
  canEdit: boolean;
}

function SectionEditLink({ sectionKey, canEdit }: SectionEditLinkProps) {
  if (!canEdit) return null;
  const baseAdmin = publicEnv.adminUrl.replace(/\/+$/, "");
  return (
    <Link
      href={`${baseAdmin}/content?section=${encodeURIComponent(sectionKey)}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-thistle-700/25 bg-thistle-50 px-3 py-1 text-xs font-semibold text-thistle-900 transition-colors hover:bg-thistle-100"
    >
      <Edit3 className="h-3.5 w-3.5" />
      Edit in CMS
    </Link>
  );
}

export function HomePageSections({
  sections,
  products,
  dataSource,
  profile,
}: HomePageSectionsProps) {
  const canEdit =
    publicEnv.cmsPreviewEnabled &&
    Boolean(profile && (profile.role === "ADMIN" || profile.role === "SUPER_ADMIN"));

  const hero = sections.hero;
  const trustStrip = sections.trust_strip;
  const featuredProducts = sections.featured_products;
  const howItWorks = sections.how_it_works;
  const glasgowService = sections.glasgow_service;
  const testimonials = sections.testimonials;
  const faq = sections.faq;
  const adminPortalCard = sections.admin_portal_card;

  const heroBody = (hero?.body_json ?? {}) as Record<string, unknown>;
  const heroHighlights = Array.isArray(heroBody.highlights)
    ? heroBody.highlights.filter((x): x is string => typeof x === "string")
    : [];

  const trustItems = Array.isArray((trustStrip?.body_json as Record<string, unknown>)?.items)
    ? ((trustStrip.body_json as Record<string, unknown>).items as Array<{
        title?: string;
        description?: string;
      }>)
    : [];

  const steps = Array.isArray((howItWorks?.body_json as Record<string, unknown>)?.steps)
    ? ((howItWorks.body_json as Record<string, unknown>).steps as Array<{
        step?: string;
        title?: string;
        description?: string;
      }>)
    : [];

  const glasgowBody = (glasgowService?.body_json ?? {}) as Record<string, unknown>;
  const glasgowAreas = Array.isArray(glasgowBody.areas)
    ? glasgowBody.areas.filter((x): x is string => typeof x === "string")
    : [];

  const quotes = Array.isArray((testimonials?.body_json as Record<string, unknown>)?.quotes)
    ? ((testimonials.body_json as Record<string, unknown>).quotes as Array<{
        quote?: string;
        author?: string;
      }>)
    : [];

  const faqItems = Array.isArray((faq?.body_json as Record<string, unknown>)?.items)
    ? ((faq.body_json as Record<string, unknown>).items as Array<{
        question?: string;
        answer?: string;
      }>)
    : [];

  const heroCtaHref = sanitizeCmsHref(hero?.cta_href);
  const heroSecondaryCtaHref = sanitizeCmsHref(hero?.secondary_cta_href);
  const featuredCtaHref = sanitizeCmsHref(featuredProducts?.cta_href);
  const howItWorksCtaHref = sanitizeCmsHref(howItWorks?.cta_href);

  return (
    <main>
      {canEdit ? (
        <div className="border-b border-thistle-700/20 bg-thistle-100/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-thistle-950 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-thistle-700" />
              CMS Preview Active ({dataSource === "supabase" ? "Live Supabase" : "Default Seed"})
            </span>
            <Link
              href={`${publicEnv.adminUrl.replace(/\/+$/, "")}/content`}
              className="font-semibold text-thistle-900 underline underline-offset-4 hover:text-thistle-950"
            >
              Open Full Admin CMS →
            </Link>
          </div>
        </div>
      ) : null}

      {/* Hero Section */}
      {hero?.is_visible ? (
        <section className="relative overflow-hidden border-b border-thistle-900/10 bg-gradient-to-b from-thistle-50 via-parchment to-parchment py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-thistle-700/20 bg-white px-3.5 py-1 text-xs font-semibold tracking-wide text-thistle-900 shadow-xs">
                  {typeof heroBody.eyebrow === "string"
                    ? heroBody.eyebrow
                    : "Purple Thistle Print · Glasgow"}
                </span>
                <SectionEditLink sectionKey="hero" canEdit={canEdit} />
              </div>

              <h1 className="font-serif text-4xl font-semibold tracking-tight text-thistle-950 sm:text-5xl lg:text-6xl">
                {hero.heading}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-stone sm:text-lg">
                {hero.subheading}
              </p>

              <ul className="space-y-2.5 pt-1 text-sm text-ink">
                {heroHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-thistle-700" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {hero.cta_label && heroCtaHref ? (
                  <Link
                    href={heroCtaHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-thistle-950"
                  >
                    <span>{hero.cta_label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}

                {hero.secondary_cta_label && heroSecondaryCtaHref ? (
                  <Link
                    href={heroSecondaryCtaHref}
                    className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/20 bg-white px-6 py-3.5 text-sm font-semibold text-thistle-950 transition-colors hover:bg-thistle-50"
                  >
                    <span>{hero.secondary_cta_label}</span>
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-thistle-900/15 bg-white p-7 shadow-sm">
                <div className="flex items-center justify-between border-b border-thistle-900/10 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                      Glasgow Memorial Print Desk
                    </p>
                    <p className="font-serif text-2xl font-semibold text-thistle-950">
                      Same-Day & 24hr Proofs
                    </p>
                  </div>
                  <Printer className="h-8 w-8 text-thistle-700" />
                </div>

                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <FileCheck className="mt-0.5 h-5 w-5 shrink-0 text-thistle-700" />
                    <div>
                      <dt className="font-semibold text-ink">
                        Personal Proof Review
                      </dt>
                      <dd className="text-stone">
                        View and approve your print-ready PDF directly in your Member Portal before presses roll.
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-thistle-700" />
                    <div>
                      <dt className="font-semibold text-ink">
                        Hybrid GBP Checkout
                      </dt>
                      <dd className="text-stone">
                        Pay securely upfront via Stripe or choose Request Proof & Pay on Approval.
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-thistle-700" />
                    <div>
                      <dt className="font-semibold text-ink">
                        Local Glasgow Pickup or Courier
                      </dt>
                      <dd className="text-stone">
                        Convenient Glasgow collection or tracked delivery to families and funeral directors.
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Trust Strip */}
      {trustStrip?.is_visible ? (
        <section className="border-b border-thistle-900/10 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-thistle-950 sm:text-3xl">
                  {trustStrip.heading}
                </h2>
                <p className="mt-1 text-sm text-stone">{trustStrip.subheading}</p>
              </div>
              <SectionEditLink sectionKey="trust_strip" canEdit={canEdit} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trustItems.map((item, idx) => (
                <div
                  key={`${item.title ?? "trust"}-${idx}`}
                  className="rounded-xl border border-thistle-900/10 bg-parchment p-5"
                >
                  <h3 className="font-serif text-xl font-semibold text-thistle-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Featured Products */}
      {featuredProducts?.is_visible ? (
        <section id="products" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
                    Bespoke Stationery
                  </span>
                  <SectionEditLink sectionKey="featured_products" canEdit={canEdit} />
                </div>
                <h2 className="font-serif text-3xl font-semibold text-thistle-950 sm:text-4xl">
                  {featuredProducts.heading}
                </h2>
                <p className="text-sm leading-relaxed text-stone sm:text-base">
                  {featuredProducts.subheading}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/20 bg-white px-5 py-3 text-sm font-semibold text-thistle-950 transition-colors hover:bg-thistle-50"
                >
                  View Full Catalogue
                </Link>
                {featuredProducts.cta_label && featuredCtaHref ? (
                  <Link
                    href={featuredCtaHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-thistle-950"
                  >
                    {featuredProducts.cta_label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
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
                    <h3 className="font-serif text-2xl font-semibold text-thistle-950">
                      <Link
                        href={`/products/${product.slug}`}
                        className="hover:text-thistle-700"
                      >
                        {product.name}
                      </Link>
                    </h3>
                    <p className="text-sm leading-relaxed text-stone">
                      {product.short_description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-thistle-900/10 pt-4">
                    <div>
                      <p className="text-xs text-stone">Pricing</p>
                      <p className="text-base font-bold text-thistle-950">
                        {CALL_FOR_UPDATE_LABEL}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-stone">
                        {product.turnaround_hours}hr turnaround
                      </p>
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-thistle-900 hover:text-thistle-700"
                      >
                        View Options
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* How It Works */}
      {howItWorks?.is_visible ? (
        <section
          id="how-it-works"
          className="border-y border-thistle-900/10 bg-parchment-deep/60 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
                    Guided Ordering
                  </span>
                  <SectionEditLink sectionKey="how_it_works" canEdit={canEdit} />
                </div>
                <h2 className="font-serif text-3xl font-semibold text-thistle-950 sm:text-4xl">
                  {howItWorks.heading}
                </h2>
                <p className="text-sm text-stone sm:text-base">
                  {howItWorks.subheading}
                </p>
              </div>
              {howItWorks.cta_label && howItWorksCtaHref ? (
                <Link
                  href={howItWorksCtaHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/20 bg-white px-5 py-2.5 text-sm font-semibold text-thistle-950 hover:bg-thistle-50"
                >
                  {howItWorks.cta_label}
                </Link>
              ) : null}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((item, idx) => (
                <div
                  key={`${item.step ?? idx}`}
                  className="rounded-2xl border border-thistle-900/10 bg-white p-6"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-thistle-900 text-xs font-bold text-white">
                    {item.step ?? `0${idx + 1}`}
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Glasgow Local Service */}
      {glasgowService?.is_visible ? (
        <section id="glasgow-service" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 rounded-2xl border border-thistle-900/10 bg-white p-8 shadow-xs lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-thistle-700">
                    <MapPin className="h-4 w-4" />
                    Glasgow & West of Scotland
                  </span>
                  <SectionEditLink sectionKey="glasgow_service" canEdit={canEdit} />
                </div>
                <h2 className="font-serif text-3xl font-semibold text-thistle-950 sm:text-4xl">
                  {glasgowService.heading}
                </h2>
                <p className="text-sm leading-relaxed text-stone sm:text-base">
                  {glasgowService.subheading}
                </p>
                {typeof glasgowBody.collectionNote === "string" ? (
                  <p className="rounded-xl bg-thistle-50 p-4 text-sm text-thistle-950">
                    {glasgowBody.collectionNote}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/info/turnaround-and-delivery"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-thistle-950"
                  >
                    View Turnaround & Delivery
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/info/paper-stock-guide"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-thistle-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-thistle-950 hover:bg-thistle-50"
                  >
                    Paper Stock Guide
                  </Link>
                  <Link
                    href="/guides"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-thistle-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-thistle-950 hover:bg-thistle-50"
                  >
                    Order of Service Guides
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-thistle-900/10 bg-parchment p-6">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-thistle-950">
                    Local Areas Covered
                  </h3>
                  <ul className="mt-4 grid gap-2.5 text-sm text-ink">
                    {glasgowAreas.map((area) => (
                      <li key={area} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-thistle-700" />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {typeof glasgowBody.hours === "string" ? (
                  <p className="mt-6 border-t border-thistle-900/10 pt-4 text-xs font-semibold uppercase tracking-wide text-thistle-700">
                    {glasgowBody.hours}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Testimonials */}
      {testimonials?.is_visible ? (
        <section className="border-t border-thistle-900/10 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-thistle-950">
                  {testimonials.heading}
                </h2>
                <p className="mt-1 text-sm text-stone">
                  {testimonials.subheading}
                </p>
              </div>
              <SectionEditLink sectionKey="testimonials" canEdit={canEdit} />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {quotes.map((entry, idx) => (
                <blockquote
                  key={`${entry.author ?? idx}`}
                  className="flex flex-col justify-between rounded-2xl border border-thistle-900/10 bg-parchment p-6"
                >
                  <div className="space-y-3">
                    <MessageSquareHeart className="h-5 w-5 text-thistle-700" />
                    <p className="text-sm leading-relaxed text-ink">
                      &ldquo;{entry.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-4 pt-3 text-xs font-semibold text-thistle-900">
                    — {entry.author}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* FAQ */}
      {faq?.is_visible ? (
        <section id="faq" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-thistle-950">
                  {faq.heading}
                </h2>
                <p className="mt-1 text-sm text-stone">{faq.subheading}</p>
              </div>
              <SectionEditLink sectionKey="faq" canEdit={canEdit} />
            </div>

            <FaqAccordion items={faqItems} />
          </div>
        </section>
      ) : null}

      {/* Environment-Driven Admin Backend Portal Card */}
      <AdminPortalCard section={adminPortalCard} />
    </main>
  );
}
