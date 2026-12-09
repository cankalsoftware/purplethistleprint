import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { toggleAdminPortalCardAction } from "@/app/super-admin/actions";
import { IndexNowSubmitCard } from "@/components/portal/IndexNowSubmitCard";
import { INDEXNOW_URLS } from "@/lib/seo";
import { getEnvironmentHealthReport } from "@/lib/super-admin/queries";

interface SuperAdminEnvPageProps {
  searchParams: Promise<{ saved?: string; error?: string }>;
}

export default async function SuperAdminEnvPage({
  searchParams,
}: SuperAdminEnvPageProps) {
  const [params, report] = await Promise.all([
    searchParams,
    getEnvironmentHealthReport(),
  ]);

  const { publicConfig, integrations } = report;

  return (
    <div className="space-y-8">
      {params.saved === "card" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Storefront Admin Portal Card visibility updated.</span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      {/* Secret-Safe Integration Readiness */}
      <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-thistle-700" />
          <div>
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Integration & Secret Readiness
            </h2>
            <p className="text-sm text-stone">
              Only boolean configuration status is shown — raw API keys and
              webhook secrets are never exposed to the browser.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-thistle-900/10 bg-parchment/40 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-thistle-950">
                  {item.name}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.configured
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {item.configured ? "Configured" : "Not Set"}
                </span>
              </div>
              <p className="text-xs text-stone">{item.purpose}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Public Feature Flags & Live Storefront Card Toggle */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-thistle-700" />
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Public Environment Flags
            </h2>
          </div>

          <dl className="divide-y divide-thistle-900/10 text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-stone">Canonical SEO URL</dt>
              <dd className="font-mono text-xs text-thistle-950">
                {publicConfig.seoSiteUrl}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-stone">Auth Redirect URL (NEXT_PUBLIC_SITE_URL)</dt>
              <dd className="font-mono text-xs text-thistle-950">
                {publicConfig.siteUrl}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-stone">Admin Path (NEXT_PUBLIC_ADMIN_URL)</dt>
              <dd className="font-mono text-xs text-thistle-950">
                {publicConfig.adminUrl}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-stone">Env Admin Card (NEXT_PUBLIC_SHOW_ADMIN_CARD)</dt>
              <dd className="font-semibold text-thistle-950">
                {String(publicConfig.showAdminCard)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-stone">CMS Preview Bar (NEXT_PUBLIC_CMS_PREVIEW_ENABLED)</dt>
              <dd className="font-semibold text-thistle-950">
                {String(publicConfig.cmsPreviewEnabled)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-stone">Super Admin Label</dt>
              <dd className="font-semibold text-thistle-950">
                {publicConfig.superAdminName}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Storefront Admin Portal Card
          </h2>
          <p className="text-sm leading-relaxed text-stone">
            Control whether the backend portal access card renders at the bottom
            of the public homepage (<code>site_sections.admin_portal_card</code>).
          </p>

          <div className="flex items-center justify-between rounded-xl bg-parchment/60 p-4 text-sm">
            <span className="font-medium text-ink">Current DB Visibility</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-thistle-950">
              {publicConfig.adminPortalCardVisible ? (
                <>
                  <Eye className="h-4 w-4 text-emerald-700" />
                  Visible
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-stone" />
                  Hidden
                </>
              )}
            </span>
          </div>

          <form action={toggleAdminPortalCardAction}>
            <input
              type="hidden"
              name="nextVisible"
              value={String(!publicConfig.adminPortalCardVisible)}
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-thistle-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
            >
              {publicConfig.adminPortalCardVisible
                ? "Hide Admin Card on Front Page"
                : "Show Admin Card on Front Page"}
            </button>
          </form>
        </section>
      </div>

      {/* One-Click IndexNow Submission */}
      <IndexNowSubmitCard
        seoSiteUrl={publicConfig.seoSiteUrl}
        urls={INDEXNOW_URLS}
      />
    </div>
  );
}
