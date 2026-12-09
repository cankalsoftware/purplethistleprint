import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getHomePageContent } from "@/lib/cms/queries";
import {
  LEGAL_DOCUMENTS,
  LEGAL_LAST_UPDATED,
  LEGAL_POLICY_VERSION,
  LEGAL_TRADER_DETAILS,
} from "@/lib/legal/documents";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Legal, Privacy & UK GDPR Compliance Hub",
  description:
    "Terms & Conditions, UK GDPR Privacy Policy, Cookie Policy, Artwork Copyright, Returns Policy, and 6-month / 12-month Data Retention Schedule for Purple Thistle Print.",
  path: "/legal",
});

export default async function LegalHubPage() {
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
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-stone">
            <Link href="/" className="hover:text-thistle-900">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-thistle-950">Legal &amp; Privacy</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-thistle-700">
                <ShieldCheck className="h-4 w-4" />
                Legal &amp; UK GDPR Transparency
              </span>
              <h1 className="font-serif text-4xl font-semibold text-thistle-950 sm:text-5xl">
                Legal, Privacy &amp; Data Care
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-stone">
                Bereaved families and funeral directors trust us with deeply
                personal names, dates, readings, and cherished photographs. These
                policies explain our printing terms, copyright safeguards,
                strict <strong className="text-ink">6-month operational retention</strong>,
                and your right to erase your account and data at any time.
              </p>
              <p className="text-xs text-stone">
                Policy Version: <strong>{LEGAL_POLICY_VERSION}</strong> · Last
                Updated: <strong>{LEGAL_LAST_UPDATED}</strong>
              </p>
            </div>

            <aside className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-3 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                Trader &amp; Data Controller
              </p>
              <dl className="space-y-2 text-xs text-stone">
                <div>
                  <dt className="font-semibold text-thistle-950">Trading Name</dt>
                  <dd>
                    {LEGAL_TRADER_DETAILS.tradingName} ({LEGAL_TRADER_DETAILS.legalStatus})
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-thistle-950">Studio Location</dt>
                  <dd>{LEGAL_TRADER_DETAILS.location}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-thistle-950">Privacy &amp; Legal Contact</dt>
                  <dd>
                    <a
                      href={`mailto:${LEGAL_TRADER_DETAILS.email}`}
                      className="font-medium text-thistle-900 hover:underline"
                    >
                      {LEGAL_TRADER_DETAILS.email}
                    </a>{" "}
                    ·{" "}
                    <a
                      href={LEGAL_TRADER_DETAILS.telephoneHref}
                      className="font-medium text-thistle-900 hover:underline"
                    >
                      {LEGAL_TRADER_DETAILS.phone}
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="pt-2 border-t border-thistle-900/10 flex flex-wrap gap-2">
                <Link
                  href="/account/privacy"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Manage or Erase My Data</span>
                </Link>
              </div>
            </aside>
          </div>

          <div className="grid gap-4 rounded-2xl border border-thistle-700/20 bg-thistle-50/70 p-6 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-thistle-900">
                <Lock className="h-3.5 w-3.5" />
                6-Month File Retention
              </p>
              <p className="text-xs leading-relaxed text-ink">
                Uploaded photos, wording, PDF proofs, and Member orders are held
                for at most 6 months unless erased sooner by you.
              </p>
            </div>
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-thistle-900">
                <Trash2 className="h-3.5 w-3.5" />
                Self-Service Erasure
              </p>
              <p className="text-xs leading-relaxed text-ink">
                Delete your account, orders, and all files anytime inside{" "}
                <Link href="/account/privacy" className="underline font-semibold">
                  My Account → Privacy &amp; Data
                </Link>{" "}
                with instant email confirmation.
              </p>
            </div>
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-thistle-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                12-Month Compliance Proof
              </p>
              <p className="text-xs leading-relaxed text-ink">
                Minimal cryptographic consent and erasure receipts stay in our
                database for 12 months under UK GDPR Article 5(2) accountability.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {LEGAL_DOCUMENTS.map((doc) => (
              <article
                key={doc.slug}
                className="flex flex-col justify-between rounded-2xl border border-thistle-900/10 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
                    <FileText className="h-4 w-4" />
                    <span>Legal Document</span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                    <Link
                      href={`/legal/${doc.slug}`}
                      className="hover:text-thistle-700"
                    >
                      {doc.title}
                    </Link>
                  </h2>
                  <p className="text-xs font-medium text-thistle-800">
                    {doc.legalFramework}
                  </p>
                  <p className="text-sm leading-relaxed text-stone">
                    {doc.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-thistle-900/10 pt-4">
                  <Link
                    href={`/legal/${doc.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-thistle-900 hover:text-thistle-700"
                  >
                    Read Full Policy
                    <ArrowRight className="h-4 w-4" />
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
