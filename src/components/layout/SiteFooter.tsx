import Link from "next/link";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { publicEnv } from "@/lib/env";
import type { SiteSection } from "@/types/domain";

interface SiteFooterProps {
  footerSection?: SiteSection;
}

export function SiteFooter({ footerSection }: SiteFooterProps) {
  const body = (footerSection?.body_json ?? {}) as Record<string, unknown>;
  const address =
    typeof body.address === "string"
      ? body.address
      : "Glasgow, Scotland (Bearsden & Greater Glasgow Service)";
  const phone = typeof body.phone === "string" ? body.phone : "0141 000 0000";
  const email =
    typeof body.email === "string" ? body.email : "orders@purplethistleprint.com";
  const legacyNote =
    typeof body.legacyNote === "string"
      ? body.legacyNote
      : "Continuing Glasgow's print tradition from Purple Edge Graphics";

  return (
    <footer className="border-t border-thistle-900/10 bg-thistle-950 text-thistle-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <ThistleLogo inverted />
          <p className="max-w-md text-sm leading-relaxed text-thistle-100/80">
            {footerSection?.subheading ||
              "Compassionate funeral stationery, orders of service, and memorial keepsakes printed in Glasgow."}
          </p>
          <p className="text-xs text-amber-200/90">{legacyNote}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Stationery & Guides
          </h3>
          <ul className="space-y-2 text-sm text-thistle-100/80">
            <li>
              <Link href="/products" className="hover:text-white">
                Funeral Stationery Catalogue
              </Link>
            </li>
            <li>
              <Link href="/guides" className="hover:text-white">
                Bereavement Stationery Guides
              </Link>
            </li>
            <li>
              <Link href="/info/about-us" className="hover:text-white">
                About Purple Thistle Print
              </Link>
            </li>
            <li>
              <Link
                href="/info/turnaround-and-delivery"
                className="hover:text-white"
              >
                Glasgow Turnaround & Delivery
              </Link>
            </li>
            <li>
              <Link href="/info/paper-stock-guide" className="hover:text-white">
                Paper Stock & Finishing Guide
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Portals & Access
          </h3>
          <ul className="space-y-2 text-sm text-thistle-100/80">
            <li>
              <Link href="/account" className="hover:text-white">
                Member Order & Proof Portal
              </Link>
            </li>
            <li>
              <Link href={publicEnv.adminUrl} className="hover:text-white">
                Admin CMS & Print Desk
              </Link>
            </li>
            <li>
              <Link href="/super-admin" className="hover:text-white">
                Super Admin ({publicEnv.superAdminName})
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Client & Staff Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Glasgow Print Studio
          </h3>
          <ul className="space-y-2.5 text-sm text-thistle-100/80">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-amber-200" />
              <span>{phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-amber-200" />
              <span>{email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-thistle-100/70 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {publicEnv.siteName} · purplethistleprint.com
          </p>
          <a
            href={publicEnv.superAdminUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-thistle-100/85 hover:text-white"
          >
            <span>Platform & Super Admin by {publicEnv.superAdminName}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
