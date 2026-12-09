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
        { label: "Overview", href: "/account" },
        { label: "New Order", href: "/#products" },
        { label: "Proofs", href: "/account#proofs" },
        { label: "Messages", href: "/account#messages" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
