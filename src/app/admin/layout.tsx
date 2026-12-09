import type { Metadata } from "next";
import { PortalShell } from "@/components/portal/PortalShell";
import { requireRole } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Store Admin CMS & Print Desk",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole("ADMIN", "/admin");

  return (
    <PortalShell
      profile={profile}
      portalTitle="Store Admin CMS & Print Desk"
      portalSubtitle={`Manage front-page sections, pages/posts, products, client orders & PDF proofs, or message ${publicEnv.superAdminName}.`}
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Front Page CMS", href: "/admin/content" },
        { label: "Pages & Guides", href: "/admin/pages" },
        { label: "Products", href: "/admin/products" },
        { label: "Orders & Proofs", href: "/admin/orders" },
        { label: "Support", href: "/admin/support" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
