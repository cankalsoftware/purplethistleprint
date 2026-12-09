import Link from "next/link";
import {
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from "lucide-react";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { CookieSettingsButton } from "@/components/legal/CookieConsentBanner";
import { DEFAULT_SOCIAL_LINKS } from "@/lib/cms/defaults";
import { publicEnv } from "@/lib/env";
import type { SiteSection, SocialLink } from "@/types/domain";

interface SiteFooterProps {
  footerSection?: SiteSection;
}

function parseSafeSocialLinks(raw: unknown): SocialLink[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_SOCIAL_LINKS;
  }

  const parsed: SocialLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const platform =
      typeof obj.platform === "string" ? obj.platform.trim() : "";
    const label = typeof obj.label === "string" ? obj.label.trim() : "";
    const url = typeof obj.url === "string" ? obj.url.trim() : "";
    if (!url || (!url.startsWith("https://") && !url.startsWith("http://"))) {
      continue;
    }
    parsed.push({
      platform: platform || "Website",
      label: label || platform || "Social Link",
      url,
    });
  }

  return parsed.length > 0 ? parsed : DEFAULT_SOCIAL_LINKS;
}

function renderSocialIcon(platform: string) {
  const key = platform.toLowerCase();
  if (key.includes("facebook")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H8v3h2.2V21h3.3z" />
      </svg>
    );
  }
  if (key.includes("instagram")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (key.includes("linkedin")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M6.9 8.5a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8zM5.2 10h3.4v9.5H5.2V10zm5.5 0H14v1.3h.1c.5-.9 1.6-1.6 3.1-1.6 3.3 0 3.9 2.1 3.9 4.9v4.9h-3.4v-4.3c0-1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.4h-3.4V10z" />
      </svg>
    );
  }
  if (key.includes("youtube")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
      </svg>
    );
  }
  if (key.includes("whatsapp")) return <MessageCircle className="h-4 w-4" />;
  if (key.includes("x") || key.includes("twitter") || key.includes("tiktok")) {
    return <Share2 className="h-4 w-4" />;
  }
  return <Globe className="h-4 w-4" />;
}

export function SiteFooter({ footerSection }: SiteFooterProps) {
  const body = (footerSection?.body_json ?? {}) as Record<string, unknown>;
  const address =
    typeof body.address === "string"
      ? body.address
      : "Bearsden & Greater Glasgow, Scotland";
  const phone = typeof body.phone === "string" ? body.phone : "07770 677150";
  const email =
    typeof body.email === "string"
      ? body.email
      : "sales@purplethistleprint.com";
  const heritageNote =
    typeof body.heritageNote === "string"
      ? body.heritageNote
      : "Over 20 years of trusted local printing & stationery care in Bearsden and Glasgow";
  const socialLinks = parseSafeSocialLinks(body.socialLinks);

  return (
    <footer className="border-t border-thistle-900/10 bg-thistle-950 text-thistle-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="space-y-4">
          <ThistleLogo inverted />
          <p className="max-w-md text-sm leading-relaxed text-thistle-100/80">
            {footerSection?.subheading ||
              "Compassionate funeral stationery, orders of service, and memorial keepsakes rooted in Bearsden and serving Greater Glasgow."}
          </p>
          <p className="text-xs text-amber-200/90">{heritageNote}</p>

          {socialLinks.length > 0 ? (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Follow Us
              </p>
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((link, idx) => (
                  <a
                    key={`${link.platform}-${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                  >
                    {renderSocialIcon(link.platform)}
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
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
            Client Portal
          </h3>
          <ul className="space-y-2 text-sm text-thistle-100/80">
            <li>
              <Link href="/account" className="hover:text-white">
                Member Order &amp; Proof Portal
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-white">
                Create Account
              </Link>
            </li>
            <li>
              <Link href="/account/privacy" className="hover:text-white">
                Privacy &amp; Data Controls
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Legal &amp; Privacy
          </h3>
          <ul className="space-y-2 text-sm text-thistle-100/80">
            <li>
              <Link href="/legal/terms" className="hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/legal/privacy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/legal/cookies" className="hover:text-white">
                Cookie Policy
              </Link>
            </li>
            <li>
              <Link
                href="/legal/artwork-and-copyright"
                className="hover:text-white"
              >
                Artwork &amp; Copyright
              </Link>
            </li>
            <li>
              <Link
                href="/legal/returns-and-refunds"
                className="hover:text-white"
              >
                Returns &amp; Refunds
              </Link>
            </li>
            <li>
              <Link href="/legal/data-retention" className="hover:text-white">
                Data Retention (6m / 12m)
              </Link>
            </li>
            <li>
              <Link href="/legal/acceptable-use" className="hover:text-white">
                Acceptable Use
              </Link>
            </li>
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Bearsden & Glasgow Studio
          </h3>
          <ul className="space-y-2.5 text-sm text-thistle-100/80">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-amber-200" />
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="hover:text-white"
              >
                {phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-amber-200" />
              <a href={`mailto:${email}`} className="hover:text-white">
                {email}
              </a>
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
            <span>Platform &amp; Super Admin by {publicEnv.superAdminName}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
