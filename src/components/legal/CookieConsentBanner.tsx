"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

const COOKIE_NAME = "ptp_cookie_consent";
const POLICY_VERSION = "2026-12-v1";
const CONSENT_CHANGED_EVENT = "ptp:cookie-consent-changed";
const OPEN_SETTINGS_EVENT = "ptp:open-cookie-settings";

interface CookieConsentState {
  version: string;
  necessary: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
}

function subscribeConsent(callback: () => void): () => void {
  window.addEventListener(CONSENT_CHANGED_EVENT, callback);
  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, callback);
  };
}

function getCookieSnapshot(): string {
  if (typeof document === "undefined") {
    return "SERVER";
  }
  const cookies = document.cookie.split(";").map((part) => part.trim());
  const match = cookies.find((c) => c.startsWith(`${COOKIE_NAME}=`));
  return match ? decodeURIComponent(match.slice(COOKIE_NAME.length + 1)) : "";
}

function getServerConsentSnapshot(): string {
  return "SERVER";
}

function parseConsentState(raw: string): CookieConsentState | null {
  if (!raw || raw === "SERVER") return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.functional !== "boolean") {
      return null;
    }
    return {
      version: typeof parsed.version === "string" ? parsed.version : POLICY_VERSION,
      necessary: true,
      analytics: parsed.analytics,
      functional: parsed.functional,
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function writeConsentCookie(analytics: boolean, functional: boolean) {
  const payload: CookieConsentState = {
    version: POLICY_VERSION,
    necessary: true,
    analytics,
    functional,
    updatedAt: new Date().toISOString(),
  };

  const secureFlag =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(
    JSON.stringify(payload)
  )}; Max-Age=31536000; Path=/; SameSite=Lax${secureFlag}`;

  window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));

  void fetch("/api/legal/cookie-consent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ analytics, functional }),
  }).catch(() => {
    // Non-blocking audit sync for signed-in visitors
  });
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={
        className ??
        "inline-flex items-center gap-1.5 text-thistle-100/80 transition-colors hover:text-white"
      }
    >
      <Cookie className="h-3.5 w-3.5" />
      <span>Cookie Settings</span>
    </button>
  );
}

export function CookieConsentBanner() {
  const rawSnapshot = useSyncExternalStore(
    subscribeConsent,
    getCookieSnapshot,
    getServerConsentSnapshot
  );

  const savedConsent = parseConsentState(rawSnapshot);
  const needsInitialChoice = rawSnapshot !== "SERVER" && savedConsent === null;

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);
  const [functionalDraft, setFunctionalDraft] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      const current = parseConsentState(getCookieSnapshot());
      setAnalyticsDraft(current?.analytics ?? false);
      setFunctionalDraft(current?.functional ?? false);
      setIsSettingsOpen(true);
    };

    window.addEventListener(OPEN_SETTINGS_EVENT, handleOpen);
    return () => {
      window.removeEventListener(OPEN_SETTINGS_EVENT, handleOpen);
    };
  }, []);

  if (!needsInitialChoice && !isSettingsOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie and Privacy Preferences"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-thistle-900/15 bg-white/98 p-4 shadow-2xl backdrop-blur sm:p-6"
    >
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
              <ShieldCheck className="h-4 w-4" />
              <span>UK GDPR &amp; PECR Cookie Choices</span>
            </div>
            <h2 className="font-serif text-xl font-semibold text-thistle-950">
              Your Privacy &amp; Cookie Preferences
            </h2>
            <p className="text-xs leading-relaxed text-stone sm:text-sm">
              We use strictly necessary cookies to keep your Member Portal
              sign-in secure and remember your privacy choice. Optional
              analytics and experience cookies remain switched{" "}
              <strong className="text-ink">off by default</strong> unless you
              opt in. Read our{" "}
              <Link
                href="/legal/cookies"
                className="font-semibold text-thistle-900 underline underline-offset-2"
              >
                Cookie Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/legal/privacy"
                className="font-semibold text-thistle-900 underline underline-offset-2"
              >
                Privacy Policy
              </Link>{" "}
              (6-month operational data retention).
            </p>
          </div>

          {savedConsent ? (
            <button
              type="button"
              onClick={() => setIsSettingsOpen(false)}
              aria-label="Close cookie preferences"
              className="rounded-lg border border-thistle-900/15 p-2 text-stone hover:bg-thistle-50 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {isSettingsOpen ? (
          <div className="grid gap-3 rounded-xl border border-thistle-900/10 bg-parchment/50 p-4 sm:grid-cols-3">
            <div className="space-y-1 rounded-lg bg-white p-3 border border-thistle-900/10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-thistle-950">
                  Strictly Necessary
                </span>
                <span className="rounded-full bg-thistle-100 px-2 py-0.5 text-[10px] font-semibold text-thistle-900">
                  Always Active
                </span>
              </div>
              <p className="text-xs text-stone">
                Authentication sessions and saving your cookie consent decision.
              </p>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg bg-white p-3 border border-thistle-900/10">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-thistle-950">
                  Optional Experience Cookies
                </span>
                <span className="block text-xs text-stone">
                  Remembers gentle layout preferences while browsing stationery.
                </span>
              </div>
              <input
                type="checkbox"
                checked={functionalDraft}
                onChange={(e) => setFunctionalDraft(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-thistle-900/30 text-thistle-900 focus:ring-thistle-700"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg bg-white p-3 border border-thistle-900/10">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-thistle-950">
                  Optional Analytics
                </span>
                <span className="block text-xs text-stone">
                  Google Analytics (GA4) with IP anonymisation &amp; zero ad
                  tracking to improve public guides. Blocked until opted in.
                </span>
              </div>
              <input
                type="checkbox"
                checked={analyticsDraft}
                onChange={(e) => setAnalyticsDraft(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-thistle-900/30 text-thistle-900 focus:ring-thistle-700"
              />
            </label>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsSettingsOpen((prev) => {
                if (!prev) {
                  setAnalyticsDraft(savedConsent?.analytics ?? false);
                  setFunctionalDraft(savedConsent?.functional ?? false);
                }
                return !prev;
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-thistle-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-thistle-950 transition-colors hover:bg-thistle-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{isSettingsOpen ? "Hide Preferences" : "Manage Preferences"}</span>
          </button>

          {isSettingsOpen ? (
            <button
              type="button"
              onClick={() => {
                writeConsentCookie(analyticsDraft, functionalDraft);
                setIsSettingsOpen(false);
              }}
              className="rounded-xl border border-thistle-900 bg-white px-4 py-2.5 text-xs font-semibold text-thistle-900 transition-colors hover:bg-thistle-50"
            >
              Save Preferences
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => {
              writeConsentCookie(false, false);
              setIsSettingsOpen(false);
            }}
            className="rounded-xl border border-thistle-900/25 bg-parchment px-4 py-2.5 text-xs font-semibold text-thistle-950 transition-colors hover:bg-thistle-100"
          >
            Reject Non-Essential
          </button>

          <button
            type="button"
            onClick={() => {
              writeConsentCookie(true, true);
              setIsSettingsOpen(false);
            }}
            className="rounded-xl bg-thistle-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-thistle-950"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
