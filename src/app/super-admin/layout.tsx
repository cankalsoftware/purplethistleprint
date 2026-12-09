import type { Metadata } from "next";
import { PortalShell } from "@/components/portal/PortalShell";
import { requireRole } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Super Admin Console",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole("SUPER_ADMIN", "/super-admin");

  return (
    <PortalShell
      profile={profile}
      portalTitle={`Super Admin Console (${publicEnv.superAdminName})`}
      portalSubtitle="Platform governance, Admin design & engineering tickets, RBAC role management, env toggles, and audit logs."
      navItems={[
        { label: "Console", href: "/super-admin" },
        { label: "Tickets", href: "/super-admin/tickets" },
        { label: "RBAC Users", href: "/super-admin/users" },
        { label: "Env & Health", href: "/super-admin/env" },
        { label: "Audit Logs", href: "/super-admin/audit" },
        { label: "Store Admin", href: "/admin" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
