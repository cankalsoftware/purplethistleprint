import { Activity, LifeBuoy, Settings2, Users } from "lucide-react";
import { publicEnv } from "@/lib/env";

export default function SuperAdminPage() {
  const panels = [
    {
      id: "tickets",
      title: "Admin Support & Design Change Queue",
      description:
        "Review and resolve DESIGN_CHANGE, FRONTEND_ISSUE, BACKEND_ISSUE, and FEATURE_REQUEST tickets raised by Store Admins.",
      icon: LifeBuoy,
      badge: "Phase 5 Module",
    },
    {
      id: "users",
      title: "RBAC User & Role Management",
      description:
        "Promote or manage MEMBER, ADMIN, and SUPER_ADMIN accounts across families, funeral directors, and studio staff.",
      icon: Users,
      badge: "Phase 5 Module",
    },
    {
      id: "env",
      title: "Environment & Feature Configuration",
      description: `Admin URL: ${publicEnv.adminUrl} · Admin Card: ${String(
        publicEnv.showAdminCard
      )} · CMS Preview: ${String(publicEnv.cmsPreviewEnabled)}`,
      icon: Settings2,
      badge: "Active Env",
    },
    {
      id: "audit",
      title: "System Audit Logs",
      description:
        "Immutable trail of CMS updates, role changes, order status transitions, and support ticket resolutions.",
      icon: Activity,
      badge: "Phase 5 Module",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {panels.map((panel) => {
        const Icon = panel.icon;
        return (
          <section
            key={panel.id}
            id={panel.id}
            className="rounded-2xl border border-thistle-900/10 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <Icon className="h-6 w-6 text-thistle-700" />
              <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                {panel.badge}
              </span>
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
              {panel.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              {panel.description}
            </p>
          </section>
        );
      })}
    </div>
  );
}
