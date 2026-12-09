import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, Trash2 } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getHomePageContent } from "@/lib/cms/queries";
import {
  LEGAL_DOCUMENTS,
  LEGAL_LAST_UPDATED,
  LEGAL_POLICY_VERSION,
  LEGAL_TRADER_DETAILS,
  getLegalDocumentBySlug,
} from "@/lib/legal/documents";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface LegalDocumentPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return LEGAL_DOCUMENTS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: LegalDocumentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegalDocumentBySlug(slug);

  if (!doc) {
    return buildPageMetadata({
      title: "Legal Document Not Found",
      path: `/legal/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: doc.title,
    description: doc.description,
    path: `/legal/${doc.slug}`,
  });
}

export default async function LegalDocumentPage({
  params,
}: LegalDocumentPageProps) {
  const { slug } = await params;
  const doc = getLegalDocumentBySlug(slug);

  if (!doc) {
    notFound();
  }

  const [{ sections }, authContext] = await Promise.all([
    getHomePageContent(),
    getCurrentAuthContext(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        announcement={sections.announcement}
        profile={authContext.profile}
      />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs font-medium text-stone">
            <Link href="/" className="hover:text-thistle-900">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/legal" className="hover:text-thistle-900">
              Legal &amp; Privacy
            </Link>
            <span className="mx-2">/</span>
            <span className="text-thistle-950">{doc.shortTitle}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.65fr_0.85fr]">
            <article className="rounded-3xl border border-thistle-900/10 bg-white p-7 sm:p-10 shadow-xs space-y-8">
              <header className="space-y-3 border-b border-thistle-900/10 pb-6">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-thistle-700">
                  <ShieldCheck className="h-4 w-4" />
                  {doc.legalFramework}
                </p>
                <h1 className="font-serif text-3xl font-semibold text-thistle-950 sm:text-4xl">
                  {doc.title}
                </h1>
                <p className="text-sm leading-relaxed text-stone">
                  {doc.description}
                </p>
                <p className="text-xs text-stone">
                  Version <strong>{LEGAL_POLICY_VERSION}</strong> · Last Updated{" "}
                  <strong>{LEGAL_LAST_UPDATED}</strong>
                </p>
              </header>

              <div className="space-y-8">
                {doc.sections.map((section) => (
                  <section key={section.heading} className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-relaxed text-ink sm:text-[15px]"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 ? (
                      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink">
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                    {section.table ? (
                      <div className="overflow-x-auto rounded-xl border border-thistle-900/10">
                        <table className="min-w-full divide-y divide-thistle-900/10 text-left text-xs sm:text-sm">
                          <thead className="bg-thistle-50">
                            <tr>
                              {section.table.headers.map((header) => (
                                <th
                                  key={header}
                                  className="px-4 py-3 font-semibold text-thistle-950"
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-thistle-900/10 bg-white">
                            {section.table.rows.map((row, rowIdx) => (
                              <tr key={rowIdx}>
                                {row.map((cell, cellIdx) => (
                                  <td
                                    key={cellIdx}
                                    className="px-4 py-3 align-top leading-relaxed text-ink"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                  </section>
                ))}
              </div>

              <div className="border-t border-thistle-900/10 pt-6">
                <Link
                  href="/legal"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-thistle-900 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Legal &amp; Privacy Hub
                </Link>
              </div>
            </article>

            <aside className="space-y-6">
              <div className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-thistle-950">
                  All Legal Policies
                </h2>
                <ul className="space-y-2 text-sm">
                  {LEGAL_DOCUMENTS.map((item) => {
                    const isCurrent = item.slug === doc.slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/legal/${item.slug}`}
                          className={`block rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                            isCurrent
                              ? "bg-thistle-900 text-white"
                              : "bg-parchment/60 text-thistle-950 hover:bg-thistle-50"
                          }`}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="rounded-2xl border border-thistle-900/10 bg-thistle-950 p-6 text-white space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                  Sole Trader &amp; Data Controller
                </p>
                <p className="font-serif text-lg font-semibold">
                  {LEGAL_TRADER_DETAILS.tradingName}
                </p>
                <p className="text-xs leading-relaxed text-thistle-100/85">
                  {LEGAL_TRADER_DETAILS.location} ·{" "}
                  {LEGAL_TRADER_DETAILS.legalStatus} (no company number).
                </p>
                <div className="space-y-1 text-xs text-thistle-100">
                  <p>
                    Email:{" "}
                    <a
                      href={`mailto:${LEGAL_TRADER_DETAILS.email}`}
                      className="underline hover:text-white"
                    >
                      {LEGAL_TRADER_DETAILS.email}
                    </a>
                  </p>
                  <p>
                    Tel:{" "}
                    <a
                      href={LEGAL_TRADER_DETAILS.telephoneHref}
                      className="underline hover:text-white"
                    >
                      {LEGAL_TRADER_DETAILS.phone}
                    </a>
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href="/account/privacy"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-thistle-950 hover:bg-parchment"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Privacy &amp; Account Erasure</span>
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
