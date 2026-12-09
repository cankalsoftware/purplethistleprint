import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { signOutAction } from "@/app/auth/actions";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { formatRoleLabel } from "@/lib/auth/rbac";
import type { UserProfile } from "@/types/domain";

interface PortalNavItem {
  label: string;
  href: string;
}

interface PortalShellProps {
  profile: UserProfile;
  portalTitle: string;
  portalSubtitle: string;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}

export function PortalShell({
  profile,
  portalTitle,
  portalSubtitle,
  navItems,
  children,
}: PortalShellProps) {
  return (
    <div className="min-h-screen bg-parchment">
      <header className="border-b border-thistle-900/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <ThistleLogo href="/" subtitle={portalTitle} />
            <nav
              aria-label={`${portalTitle} Navigation`}
              className="hidden items-center gap-5 text-sm font-medium text-stone md:flex"
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-thistle-900"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-thistle-950">
                {profile.full_name || profile.email}
              </p>
              <p className="text-[11px] font-medium text-thistle-700">
                {formatRoleLabel(profile.role)}
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-thistle-900/15 px-3 py-2 text-xs font-semibold text-thistle-900 hover:bg-thistle-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Storefront
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-thistle-900 px-3 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-1">
          <h1 className="font-serif text-3xl font-semibold text-thistle-950">
            {portalTitle}
          </h1>
          <p className="text-sm text-stone">{portalSubtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
