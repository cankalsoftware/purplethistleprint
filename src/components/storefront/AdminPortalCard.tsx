import Link from "next/link";
import {
  ArrowRight,
  Edit3,
  FileCheck2,
  LifeBuoy,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { publicEnv } from "@/lib/env";
import { sanitizeCmsHref } from "@/lib/security";
import type { SiteSection } from "@/types/domain";

interface AdminPortalCardProps {
  section?: SiteSection;
}

export function AdminPortalCard({ section }: AdminPortalCardProps) {
  if (!publicEnv.showAdminCard || (section && !section.is_visible)) {
    return null;
  }

  const body = (section?.body_json ?? {}) as Record<string, unknown>;
  const highlights = Array.isArray(body.highlights)
    ? (body.highlights.filter((item): item is string => typeof item === "string"))
    : [
        "Edit Front Page Sections",
        "Manage Orders & PDF Proofs",
        `Message Super Admin (${publicEnv.superAdminName})`,
      ];

  const secondaryHref = sanitizeCmsHref(section?.secondary_cta_href) ?? "/account";

  return (
    <section
      aria-labelledby="admin-portal-card-heading"
      className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-2xl border border-thistle-900/15 bg-gradient-to-br from-thistle-950 via-thistle-900 to-thistle-700 p-7 text-white shadow-lg sm:p-10">
        <div className="grid gap-8 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-200">
              <Lock className="h-3.5 w-3.5" />
              <span>Environment-Linked Backend Portal</span>
            </div>
            <h2
              id="admin-portal-card-heading"
              className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              {section?.heading || "Storefront & Print Desk Management"}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-thistle-100 sm:text-base">
              {section?.subheading ||
                "Staff and administrators can update every homepage section, manage products and pricing, upload client PDF proofs, and message cankalsoftware.com directly."}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-thistle-50"
                >
                  <FileCheck2 className="h-3.5 w-3.5 text-amber-200" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-white/15 bg-black/20 p-5 backdrop-blur">
            <Link
              href={publicEnv.adminUrl}
              className="inline-flex items-center justify-between rounded-lg bg-white px-4 py-3 text-sm font-semibold text-thistle-950 transition-colors hover:bg-thistle-50"
            >
              <span className="inline-flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-thistle-700" />
                {section?.cta_label || "Open Admin Portal"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href={secondaryHref}
              className="inline-flex items-center justify-between rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              <span>{section?.secondary_cta_label || "Member Order Portal"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/super-admin"
              className="inline-flex items-center justify-between rounded-lg border border-amber-200/30 bg-amber-300/10 px-4 py-2.5 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-300/20"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-200" />
                Super Admin ({publicEnv.superAdminName})
              </span>
              <LifeBuoy className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
