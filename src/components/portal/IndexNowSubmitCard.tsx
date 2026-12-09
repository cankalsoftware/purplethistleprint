"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Globe, Loader2, Send } from "lucide-react";

interface IndexNowSubmitCardProps {
  seoSiteUrl: string;
  urls: readonly string[];
}

interface IndexNowResponse {
  ok?: boolean;
  status?: number;
  submittedCount?: number;
  urlList?: string[];
  error?: string;
}

export function IndexNowSubmitCard({
  seoSiteUrl,
  urls,
}: IndexNowSubmitCardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<IndexNowResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit() {
    setSubmitting(true);
    setErrorMessage(null);
    setResult(null);

    try {
      const response = await fetch("/api/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });

      const data = (await response.json()) as IndexNowResponse;
      if (!response.ok || !data.ok) {
        setErrorMessage(
          data.error ||
            `IndexNow request failed (HTTP ${data.status ?? response.status}).`
        );
        return;
      }

      setResult(data);
    } catch {
      setErrorMessage("Network error while calling /api/indexnow.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-thistle-700" />
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              IndexNow Search Ping
            </h2>
          </div>
          <p className="text-sm text-stone">
            Notify Bing, Yandex, and participating search engines of updated
            public pages for{" "}
            <span className="font-mono text-xs text-thistle-950">
              {seoSiteUrl}
            </span>{" "}
            ({urls.length} canonical URLs).
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-thistle-950 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit URLs to IndexNow
            </>
          )}
        </button>
      </div>

      {errorMessage ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {result ? (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">
                Submitted {result.submittedCount ?? urls.length} URLs to
                IndexNow (HTTP {result.status ?? 200}).
              </p>
            </div>
          </div>

          {Array.isArray(result.urlList) && result.urlList.length > 0 ? (
            <details className="text-xs text-emerald-900">
              <summary className="cursor-pointer font-medium underline underline-offset-4">
                View submitted URLs ({result.urlList.length})
              </summary>
              <ul className="mt-2 space-y-1 font-mono">
                {result.urlList.map((url) => (
                  <li key={url}>{url}</li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
