import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  FileText,
  LifeBuoy,
  MessageSquare,
  Package,
  Printer,
} from "lucide-react";
import { AdminFooterSocialEditor } from "@/components/portal/AdminFooterSocialEditor";
import { DEFAULT_SOCIAL_LINKS } from "@/lib/cms/defaults";
import { getHomePageContent } from "@/lib/cms/queries";
import { publicEnv } from "@/lib/env";
import type { SocialLink } from "@/types/domain";

interface AdminPageProps {
  searchParams: Promise<{ section?: string; saved?: string; error?: string }>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const [params, { sections }] = await Promise.all([
    searchParams,
    getHomePageContent(),
  ]);

  const footer = sections.footer;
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

  const modules = [
    {
      id: "cms",
      title: "Front Page Section Editor (site_sections)",
      description:
        "Edit every homepage element: announcement bar, hero banner, trust strip, how it works, Bearsden & Glasgow local info, testimonials, FAQ, and footer.",
      icon: Edit3,
      tag: "Phase 4 CMS",
    },
    {
      id: "pages",
      title: "Pages & Bereavement Guides",
      description:
        "Create and publish CMS pages (About Us, Turnaround, Paper Stock Guide) and helpful family articles.",
      icon: FileText,
      tag: "Phase 4 CMS",
    },
    {
      id: "products",
      title: "Products, Paper Stocks & Quote Settings",
      description:
        "Manage funeral stationery products, quantity tiers, GSM finishes, and turnaround hours.",
      icon: Package,
      tag: "Phase 4 Catalogue",
    },
    {
      id: "orders",
      title: "Order Pipeline & PDF Proof Uploader",
      description:
        "Advance orders through print stages, upload versioned PDF proofs, and view Member approval status.",
      icon: Printer,
      tag: "Phase 4 Operations",
    },
    {
      id: "messages",
      title: "Member Inbox",
      description:
        "Reply to families and funeral directors regarding wording changes, portraits, and Glasgow delivery.",
      icon: MessageSquare,
      tag: "Phase 4 Messaging",
    },
    {
      id: "super-admin-desk",
      title: `Message Super Admin (${publicEnv.superAdminName})`,
      description:
        "Submit design change requests, frontend/backend bug reports, or new feature tickets directly to cankalsoftware.com.",
      icon: LifeBuoy,
      tag: "Admin ↔ Super Admin",
    },
  ];

  return (
    <div className="space-y-8">
      {params.saved === "footer" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Footer contact details and social links have been updated on the
            front page.
          </span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      {params.section ? (
        <div className="rounded-xl border border-thistle-700/25 bg-thistle-50 p-4 text-sm text-thistle-950">
          Selected homepage section from storefront preview:{" "}
          <code className="font-semibold">{params.section}</code> (Footer &
          Social Links editor is live below; full section editor expands in
          Phase 4).
        </div>
      ) : null}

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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <section
              key={mod.id}
              id={mod.id}
              className="rounded-2xl border border-thistle-900/10 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <Icon className="h-6 w-6 text-thistle-700" />
                <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                  {mod.tag}
                </span>
              </div>
              <h2 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                {mod.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                {mod.description}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
