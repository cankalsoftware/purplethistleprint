import type { Metadata } from "next";
import { PortalShell } from "@/components/portal/PortalShell";
import { requireRole } from "@/lib/auth/rbac";

export const metadata: Metadata = {
  title: "Member Order & Proof Portal",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole("MEMBER", "/account");

  return (
    <PortalShell
      profile={profile}
      portalTitle="Member Order & Proof Portal"
      portalSubtitle="Configure print orders, upload family photos, approve PDF proofs, and message our Glasgow studio."
      navItems={[
        { label: "My Orders", href: "/account" },
        { label: "New Order", href: "/account/new" },
        { label: "Privacy & Data", href: "/account/privacy" },
        { label: "Catalogue", href: "/products" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
