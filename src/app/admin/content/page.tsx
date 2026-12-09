import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { AdminFooterSocialEditor } from "@/components/portal/AdminFooterSocialEditor";
import { AdminSectionEditor } from "@/components/portal/AdminSectionEditor";
import { getAdminAllSections } from "@/lib/admin/queries";
import { DEFAULT_SOCIAL_LINKS } from "@/lib/cms/defaults";
import type { SocialLink } from "@/types/domain";

interface AdminContentPageProps {
  searchParams: Promise<{
    section?: string;
    saved?: string;
    error?: string;
  }>;
}

export default async function AdminContentPage({
  searchParams,
}: AdminContentPageProps) {
  const [params, sections] = await Promise.all([
    searchParams,
    getAdminAllSections(),
  ]);

  const activeSection =
    sections.find((s) => s.section_key === params.section) ?? sections[0];

  const footer = sections.find((s) => s.section_key === "footer");
  const footerBody = (footer?.body_json ?? {}) as Record<string, unknown>;
  const footerEmail =
    typeof footerBody.email === "string"
      ? footerBody.email
      : "sales@purplethistleprint.com";
  const footerPhone =
    typeof footerBody.phone === "string" ? footerBody.phone : "0141 000 0000";
  const footerAddress =
    typeof footerBody.address === "string"
      ? footerBody.address
      : "Bearsden & Greater Glasgow, Scotland";
  const footerHeritage =
    typeof footerBody.heritageNote === "string"
      ? footerBody.heritageNote
      : "Over 20 years of trusted local printing & stationery care in Bearsden and Glasgow";
  const footerSocialLinks: SocialLink[] = Array.isArray(footerBody.socialLinks)
    ? (footerBody.socialLinks as SocialLink[])
    : DEFAULT_SOCIAL_LINKS;

  return (
    <div className="space-y-8">
      {params.saved === "section" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Homepage section changes saved and published to the storefront.</span>
        </div>
      ) : null}

      {params.saved === "footer" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Footer contact details and social links updated on the storefront.</span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sections Selector */}
        <aside className="rounded-2xl border border-thistle-900/10 bg-white p-4 space-y-2 lg:col-span-4">
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
            Front Page Sections
          </p>
          <ul className="space-y-1">
            {sections.map((sec) => {
              const selected = sec.section_key === activeSection?.section_key;
              return (
                <li key={sec.section_key}>
                  <Link
                    href={`/admin/content?section=${encodeURIComponent(sec.section_key)}`}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      selected
                        ? "bg-thistle-900 font-semibold text-white"
                        : "text-ink hover:bg-thistle-50"
                    }`}
                  >
                    <span>{sec.title}</span>
                    {sec.is_visible ? (
                      <Eye className="h-3.5 w-3.5 opacity-80" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 opacity-60" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Active Section Editor */}
        <div className="lg:col-span-8">
          {activeSection ? <AdminSectionEditor section={activeSection} /> : null}
        </div>
      </div>

      {/* Dedicated Footer & Social Links Visual Manager */}
      <AdminFooterSocialEditor
        initialEmail={footerEmail}
        initialPhone={footerPhone}
        initialAddress={footerAddress}
        initialHeritageNote={footerHeritage}
        initialSubheading={
          footer?.subheading ||
          "Compassionate funeral stationery, orders of service, and memorial keepsakes rooted in Bearsden and serving Greater Glasgow."
        }
        initialSocialLinks={footerSocialLinks}
      />
    </div>
  );
}
