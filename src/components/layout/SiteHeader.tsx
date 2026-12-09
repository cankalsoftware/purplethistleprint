import Link from "next/link";
import { LayoutDashboard, LogIn, ShieldCheck, UserCheck } from "lucide-react";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { MobileNavMenu } from "@/components/layout/MobileNavMenu";
import { getDefaultPortalPath } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";
import { sanitizeCmsHref } from "@/lib/security";
import type { SiteSection, UserProfile } from "@/types/domain";

interface SiteHeaderProps {
  announcement?: SiteSection;
  profile: UserProfile | null;
}

export function SiteHeader({ announcement, profile }: SiteHeaderProps) {
  const showAnnouncement = announcement?.is_visible ?? true;
  const announcementCtaHref = sanitizeCmsHref(announcement?.cta_href);
  const body = (announcement?.body_json ?? {}) as Record<string, unknown>;
  const badge = typeof body.badge === "string" ? body.badge : "Glasgow Print Studio";
  const phone = typeof body.phone === "string" ? body.phone : "07770 677150";

  const portalHref = profile ? getDefaultPortalPath(profile.role) : "/login";
  const isStaff = Boolean(
    profile && (profile.role === "ADMIN" || profile.role === "SUPER_ADMIN")
  );
  const portalLabel = profile
    ? profile.role === "SUPER_ADMIN"
      ? "Super Admin"
      : profile.role === "ADMIN"
        ? "Admin CMS"
        : "My Account"
    : "Member Login";

  return (
    <header className="sticky top-0 z-40 border-b border-thistle-900/10 bg-parchment/95 backdrop-blur">
      {showAnnouncement && announcement ? (
        <div className="bg-thistle-950 text-thistle-50">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-memorial-gold/20 px-2.5 py-0.5 font-semibold text-amber-200">
                {badge}
              </span>
              <span className="text-thistle-100">{announcement.heading}</span>
            </div>
            <div className="flex items-center gap-4 text-thistle-100/90">
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="hover:text-white transition-colors"
              >
                Studio Desk: {phone}
              </a>
              {announcement.cta_label && announcementCtaHref ? (
                <Link
                  href={announcementCtaHref}
                  className="font-semibold text-amber-200 underline-offset-4 hover:underline"
                >
                  {announcement.cta_label}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <ThistleLogo />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 text-sm font-medium text-stone md:flex"
        >
          <Link href="/products" className="transition-colors hover:text-thistle-900">
            Stationery
          </Link>
          <Link href="/guides" className="transition-colors hover:text-thistle-900">
            Guides
          </Link>
          <Link
            href="/info/turnaround-and-delivery"
            className="transition-colors hover:text-thistle-900"
          >
            Turnaround & Delivery
          </Link>
          <Link
            href="/info/about-us"
            className="transition-colors hover:text-thistle-900"
          >
            About Us
          </Link>
          <Link href="/#faq" className="transition-colors hover:text-thistle-900">
            FAQ
          </Link>
          {isStaff ? (
            <Link
              href={publicEnv.adminUrl}
              className="inline-flex items-center gap-1.5 text-thistle-700 transition-colors hover:text-thistle-950"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin Desk
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2.5">
          {!profile ? (
            <Link
              href="/register"
              className="hidden rounded-lg border border-thistle-900/20 px-3.5 py-2 text-sm font-medium text-thistle-900 transition-colors hover:bg-thistle-100/70 sm:inline-flex"
            >
              Register
            </Link>
          ) : null}

          <Link
            href={portalHref}
            className="hidden items-center gap-2 rounded-lg bg-thistle-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-thistle-950 sm:inline-flex"
          >
            {profile ? (
              profile.role === "SUPER_ADMIN" ? (
                <ShieldCheck className="h-4 w-4" />
              ) : profile.role === "ADMIN" ? (
                <LayoutDashboard className="h-4 w-4" />
              ) : (
                <UserCheck className="h-4 w-4" />
              )
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            <span>{portalLabel}</span>
          </Link>

          <MobileNavMenu
            showAdminLink={isStaff}
            adminUrl={publicEnv.adminUrl}
            isAuthenticated={Boolean(profile)}
            portalHref={portalHref}
            portalLabel={portalLabel}
          />
        </div>
      </div>
    </header>
  );
}
