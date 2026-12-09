"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { publicEnv } from "@/lib/env";

const COOKIE_NAME = "ptp_cookie_consent";
const CONSENT_CHANGED_EVENT = "ptp:cookie-consent-changed";

function subscribeConsent(callback: () => void): () => void {
  window.addEventListener(CONSENT_CHANGED_EVENT, callback);
  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, callback);
  };
}

function getAnalyticsConsentSnapshot(): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  const cookies = document.cookie.split(";").map((part) => part.trim());
  const match = cookies.find((c) => c.startsWith(`${COOKIE_NAME}=`));
  if (!match) return false;

  try {
    const parsed = JSON.parse(
      decodeURIComponent(match.slice(COOKIE_NAME.length + 1))
    ) as { analytics?: unknown };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

function isPrivatePortalPath(pathname: string): boolean {
  return (
    pathname.startsWith("/account") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/super-admin")
  );
}

/**
 * Strictly consent-gated Google Tag Manager & Google Analytics 4 loader.
 * Zero GTM/GA4 scripts or cookies run unless:
 *  1) NEXT_PUBLIC_GTM_ID or NEXT_PUBLIC_GA_MEASUREMENT_ID is enabled,
 *  2) The visitor has actively consented to Optional Analytics, and
 *  3) The current route is a public storefront/guide/legal page (never portals).
 */
export function GoogleAnalyticsLoader() {
  const pathname = usePathname() || "/";
  const analyticsConsented = useSyncExternalStore(
    subscribeConsent,
    getAnalyticsConsentSnapshot,
    getServerSnapshot
  );

  const gaId = publicEnv.gaMeasurementId;
  const gtmId = publicEnv.gtmId;
  const shouldLoad =
    Boolean(gaId || gtmId) && analyticsConsented && !isPrivatePortalPath(pathname);

  useEffect(() => {
    if (!shouldLoad || !gaId) return;
    const gtag = (
      window as unknown as { gtag?: (...args: unknown[]) => void }
    ).gtag;
    if (typeof gtag === "function") {
      gtag("config", gaId, {
        page_path: pathname,
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    }
  }, [shouldLoad, gaId, pathname]);

  if (!shouldLoad) {
    return null;
  }

  const safeGaId = gaId ? JSON.stringify(gaId) : null;

  return (
    <>
      {gtmId ? (
        <>
          <Script id="ptp-gtm-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
            `}
          </Script>
          <Script
            id="ptp-gtm-src"
            src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
            strategy="afterInteractive"
          />
        </>
      ) : null}

      {gaId && safeGaId ? (
        <>
          <Script
            id="ptp-ga4-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script id="ptp-ga4-config" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', ${safeGaId}, {
                anonymize_ip: true,
                allow_google_signals: false,
                allow_ad_personalization_signals: false
              });
            `}
          </Script>
        </>
      ) : null}
    </>
  );
}
