"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSiteSectionAction } from "@/app/admin/actions";
import type { SiteSection } from "@/types/domain";

interface AdminSectionEditorProps {
  section: SiteSection;
}

export function AdminSectionEditor({ section }: AdminSectionEditorProps) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <form
      key={section.section_key}
      action={updateSiteSectionAction}
      onSubmit={() => setIsSaving(true)}
      className="rounded-2xl border border-thistle-900/15 bg-white p-6 shadow-xs space-y-5"
    >
      <input type="hidden" name="sectionKey" value={section.section_key} />

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-thistle-900/10 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
            Section Key: {section.section_key}
          </span>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            {section.title}
          </h2>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/15 bg-parchment/50 px-3 py-2 text-xs font-semibold text-thistle-950">
          <input
            type="checkbox"
            name="isVisible"
            defaultChecked={section.is_visible}
            className="h-4 w-4 rounded border-thistle-900/30 text-thistle-900"
          />
          Visible on Storefront
        </label>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="sec-heading" className="block text-xs font-semibold text-ink">
            Heading *
          </label>
          <input
            id="sec-heading"
            name="heading"
            type="text"
            required
            defaultValue={section.heading}
            className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sec-subheading" className="block text-xs font-semibold text-ink">
            Subheading / Copy
          </label>
          <textarea
            id="sec-subheading"
            name="subheading"
            rows={3}
            defaultValue={section.subheading}
            className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="sec-cta-label" className="block text-xs font-semibold text-ink">
              Primary Button Label
            </label>
            <input
              id="sec-cta-label"
              name="ctaLabel"
              type="text"
              defaultValue={section.cta_label ?? ""}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sec-cta-href" className="block text-xs font-semibold text-ink">
              Primary Button Link
            </label>
            <input
              id="sec-cta-href"
              name="ctaHref"
              type="text"
              defaultValue={section.cta_href ?? ""}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sec-sec-label" className="block text-xs font-semibold text-ink">
              Secondary Button Label
            </label>
            <input
              id="sec-sec-label"
              name="secondaryCtaLabel"
              type="text"
              defaultValue={section.secondary_cta_label ?? ""}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sec-sec-href" className="block text-xs font-semibold text-ink">
              Secondary Button Link
            </label>
            <input
              id="sec-sec-href"
              name="secondaryCtaHref"
              type="text"
              defaultValue={section.secondary_cta_href ?? ""}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sec-body-json" className="block text-xs font-semibold text-ink">
            Structured Section Data (JSON)
          </label>
          <textarea
            id="sec-body-json"
            name="bodyJsonText"
            rows={10}
            defaultValue={JSON.stringify(section.body_json ?? {}, null, 2)}
            className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 p-3.5 font-mono text-xs text-ink outline-none focus:border-thistle-700"
          />
          <p className="text-[11px] text-stone">
            Keep JSON keys intact when editing lists such as highlights, steps,
            areas, quotes, or FAQ items.
          </p>
        </div>
      </div>

      <div className="flex justify-end border-t border-thistle-900/10 pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950 disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Save Section Changes</span>
        </button>
      </div>
    </form>
  );
}
