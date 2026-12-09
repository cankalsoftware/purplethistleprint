"use client";

import { useState } from "react";
import { Loader2, Plus, Save, Share2, Trash2 } from "lucide-react";
import { updateFooterSettingsAction } from "@/app/admin/actions";
import type { SocialLink } from "@/types/domain";

const PLATFORM_OPTIONS = [
  "Facebook",
  "Instagram",
  "LinkedIn",
  "WhatsApp",
  "X",
  "YouTube",
  "TikTok",
  "Website",
];

interface AdminFooterSocialEditorProps {
  initialEmail: string;
  initialPhone: string;
  initialAddress: string;
  initialHeritageNote: string;
  initialSubheading: string;
  initialSocialLinks: SocialLink[];
}

export function AdminFooterSocialEditor({
  initialEmail,
  initialPhone,
  initialAddress,
  initialHeritageNote,
  initialSubheading,
  initialSocialLinks,
}: AdminFooterSocialEditorProps) {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(
    initialSocialLinks.length > 0
      ? initialSocialLinks
      : [{ platform: "Facebook", label: "Facebook", url: "https://www.facebook.com/" }]
  );
  const [isSaving, setIsSaving] = useState(false);

  function addSocialLink() {
    setSocialLinks((prev) => [
      ...prev,
      { platform: "Instagram", label: "Instagram", url: "https://" },
    ]);
  }

  function updateLink(index: number, field: keyof SocialLink, value: string) {
    setSocialLinks((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  }

  function removeLink(index: number) {
    setSocialLinks((prev) => prev.filter((_, idx) => idx !== index));
  }

  return (
    <section
      id="footer-social"
      className="rounded-2xl border border-thistle-900/15 bg-white p-6 shadow-xs space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-thistle-900/10 pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-thistle-700">
            <Share2 className="h-3.5 w-3.5" />
            Live Front-Page Footer & Social Links CMS
          </span>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Footer Contact & Social Media Links
          </h2>
          <p className="text-sm text-stone">
            Update contact details and add, edit, or remove social links shown in
            the storefront footer.
          </p>
        </div>
      </div>

      <form
        action={updateFooterSettingsAction}
        onSubmit={() => setIsSaving(true)}
        className="space-y-6"
      >
        <input
          type="hidden"
          name="socialLinksJson"
          value={JSON.stringify(socialLinks)}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="footer-email" className="block text-xs font-semibold text-ink">
              Contact Email *
            </label>
            <input
              id="footer-email"
              name="email"
              type="email"
              required
              defaultValue={initialEmail}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="footer-phone" className="block text-xs font-semibold text-ink">
              Studio Phone
            </label>
            <input
              id="footer-phone"
              name="phone"
              type="text"
              defaultValue={initialPhone}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="footer-address" className="block text-xs font-semibold text-ink">
              Studio Location / Area *
            </label>
            <input
              id="footer-address"
              name="address"
              type="text"
              required
              defaultValue={initialAddress}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="footer-heritage" className="block text-xs font-semibold text-ink">
              Heritage Highlight Line
            </label>
            <input
              id="footer-heritage"
              name="heritageNote"
              type="text"
              defaultValue={initialHeritageNote}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="footer-subheading" className="block text-xs font-semibold text-ink">
              Footer Brand Description *
            </label>
            <textarea
              id="footer-subheading"
              name="subheading"
              rows={2}
              required
              defaultValue={initialSubheading}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>
        </div>

        {/* Dynamic Social Links Builder */}
        <div className="space-y-3 border-t border-thistle-900/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-thistle-950">
                Front-Page Footer Social Links
              </h3>
              <p className="text-xs text-stone">
                Add Facebook, Instagram, LinkedIn, WhatsApp, or any social profile URL.
              </p>
            </div>
            <button
              type="button"
              onClick={addSocialLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-thistle-900/20 bg-thistle-50 px-3.5 py-2 text-xs font-semibold text-thistle-950 hover:bg-thistle-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Social Link
            </button>
          </div>

          {socialLinks.length === 0 ? (
            <p className="rounded-xl bg-parchment/60 p-4 text-xs text-stone">
              No social links added. Click &ldquo;Add Social Link&rdquo; above to add one.
            </p>
          ) : (
            <div className="space-y-3">
              {socialLinks.map((link, idx) => (
                <div
                  key={idx}
                  className="grid gap-3 rounded-xl border border-thistle-900/10 bg-parchment/40 p-3.5 sm:grid-cols-12 sm:items-end"
                >
                  <div className="space-y-1 sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-stone">
                      Platform
                    </label>
                    <select
                      value={
                        PLATFORM_OPTIONS.includes(link.platform)
                          ? link.platform
                          : "Website"
                      }
                      onChange={(e) => {
                        const nextPlatform = e.target.value;
                        updateLink(idx, "platform", nextPlatform);
                        if (!link.label || PLATFORM_OPTIONS.includes(link.label)) {
                          updateLink(idx, "label", nextPlatform);
                        }
                      }}
                      className="w-full rounded-lg border border-thistle-900/20 bg-white px-2.5 py-2 text-xs text-ink outline-none focus:border-thistle-700"
                    >
                      {PLATFORM_OPTIONS.map((platform) => (
                        <option key={platform} value={platform}>
                          {platform}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-stone">
                      Button Label
                    </label>
                    <input
                      type="text"
                      required
                      value={link.label}
                      onChange={(e) => updateLink(idx, "label", e.target.value)}
                      placeholder="e.g. Facebook"
                      className="w-full rounded-lg border border-thistle-900/20 bg-white px-2.5 py-2 text-xs text-ink outline-none focus:border-thistle-700"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-stone">
                      Profile URL (https://...)
                    </label>
                    <input
                      type="url"
                      required
                      value={link.url}
                      onChange={(e) => updateLink(idx, "url", e.target.value)}
                      placeholder="https://www.facebook.com/..."
                      className="w-full rounded-lg border border-thistle-900/20 bg-white px-2.5 py-2 text-xs text-ink outline-none focus:border-thistle-700"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeLink(idx)}
                      aria-label={`Remove social link ${idx + 1}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
            <span>Save Footer & Social Links</span>
          </button>
        </div>
      </form>
    </section>
  );
}
