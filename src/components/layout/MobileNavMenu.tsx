"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Menu, X } from "lucide-react";

interface MobileNavMenuProps {
  showAdminLink: boolean;
  adminUrl: string;
  isAuthenticated: boolean;
  portalHref: string;
  portalLabel: string;
}

export function MobileNavMenu({
  showAdminLink,
  adminUrl,
  isAuthenticated,
  portalHref,
  portalLabel,
}: MobileNavMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-thistle-900/20 bg-white text-thistle-950 transition-colors hover:bg-thistle-50"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-full z-50 border-b border-thistle-900/15 bg-parchment px-4 py-5 shadow-lg">
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col space-y-3 text-sm font-medium text-ink"
          >
            <Link
              href="/products"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-thistle-100/70"
            >
              Funeral Stationery
            </Link>
            <Link
              href="/guides"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-thistle-100/70"
            >
              Helpful Guides
            </Link>
            <Link
              href="/info/turnaround-and-delivery"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-thistle-100/70"
            >
              Turnaround & Delivery
            </Link>
            <Link
              href="/info/about-us"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-thistle-100/70"
            >
              About Us
            </Link>
            <Link
              href="/#faq"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-thistle-100/70"
            >
              FAQ
            </Link>

            {showAdminLink ? (
              <Link
                href={adminUrl}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-thistle-900 hover:bg-thistle-100/70"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin Desk
              </Link>
            ) : null}

            <div className="flex flex-col gap-2 border-t border-thistle-900/10 pt-3">
              {!isAuthenticated ? (
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-thistle-900/20 bg-white px-4 py-2.5 text-center font-semibold text-thistle-950"
                >
                  Create Client Account
                </Link>
              ) : null}
              <Link
                href={portalHref}
                onClick={() => setOpen(false)}
                className="rounded-lg bg-thistle-900 px-4 py-2.5 text-center font-semibold text-white"
              >
                {portalLabel}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
