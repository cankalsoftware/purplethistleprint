import {
  Edit3,
  FileText,
  LifeBuoy,
  MessageSquare,
  Package,
  Printer,
} from "lucide-react";
import { publicEnv } from "@/lib/env";

interface AdminPageProps {
  searchParams: Promise<{ section?: string }>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;

  const modules = [
    {
      id: "cms",
      title: "Front Page Section Editor (site_sections)",
      description:
        "Edit every homepage element: announcement bar, hero banner, trust strip, how it works, Glasgow local info, testimonials, FAQ, and footer.",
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
      title: "Products, Paper Stocks & GBP Pricing",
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
    <div className="space-y-6">
      {params.section ? (
        <div className="rounded-xl border border-thistle-700/25 bg-thistle-50 p-4 text-sm text-thistle-950">
          Selected homepage section from storefront preview:{" "}
          <code className="font-semibold">{params.section}</code> (live inline
          CMS editor activates in Phase 4).
        </div>
      ) : null}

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
