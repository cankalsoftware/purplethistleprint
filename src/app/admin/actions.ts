"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/rbac";
import { DEFAULT_SITE_SECTIONS } from "@/lib/cms/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const socialLinkSchema = z.object({
  platform: z.string().trim().min(1, "Platform is required.").max(40),
  label: z.string().trim().min(1, "Label is required.").max(60),
  url: z
    .string()
    .trim()
    .url("Each social link must be a valid URL (including https://).")
    .refine(
      (value) => value.startsWith("https://") || value.startsWith("http://"),
      "Social link URLs must start with https:// or http://"
    ),
});

const footerUpdateSchema = z.object({
  email: z.string().trim().email("Please enter a valid contact email."),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().min(2, "Address is required.").max(180),
  heritageNote: z.string().trim().max(220).default(""),
  subheading: z.string().trim().min(2, "Footer summary is required.").max(320),
  socialLinksJson: z.string().default("[]"),
});

export async function updateFooterSettingsAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin");

  const parsed = footerUpdateSchema.safeParse({
    email: formData.get("email"),
    phone: formData.get("phone") || "",
    address: formData.get("address"),
    heritageNote: formData.get("heritageNote") || "",
    subheading: formData.get("subheading"),
    socialLinksJson: formData.get("socialLinksJson") || "[]",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the footer details.";
    redirect(`/admin?error=${encodeURIComponent(message)}#footer-social`);
  }

  let rawLinks: unknown;
  try {
    rawLinks = JSON.parse(parsed.data.socialLinksJson);
  } catch {
    redirect(
      `/admin?error=${encodeURIComponent("Invalid social links payload.")}#footer-social`
    );
  }

  const parsedLinks = z
    .array(socialLinkSchema)
    .max(12, "Maximum of 12 social links allowed.")
    .safeParse(rawLinks);

  if (!parsedLinks.success) {
    const message =
      parsedLinks.error.issues[0]?.message ??
      "Please check your social link URLs.";
    redirect(`/admin?error=${encodeURIComponent(message)}#footer-social`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/admin?error=${encodeURIComponent(
        "Supabase must be configured before saving live CMS updates."
      )}#footer-social`
    );
  }

  const { data: existingSection } = await supabase
    .from("site_sections")
    .select("body_json, title, heading, sort_order, is_visible")
    .eq("section_key", "footer")
    .maybeSingle();

  const existingBody =
    existingSection?.body_json &&
    typeof existingSection.body_json === "object" &&
    !Array.isArray(existingSection.body_json)
      ? (existingSection.body_json as Record<string, unknown>)
      : {};

  const nextBody: Record<string, unknown> = {
    ...existingBody,
    email: parsed.data.email,
    phone: parsed.data.phone,
    address: parsed.data.address,
    heritageNote: parsed.data.heritageNote,
    socialLinks: parsedLinks.data,
  };
  delete nextBody.legacyNote;

  const fallbackFooter = DEFAULT_SITE_SECTIONS.footer;

  const { error: upsertError } = await supabase.from("site_sections").upsert(
    {
      section_key: "footer",
      page_slug: "home",
      title: existingSection?.title || fallbackFooter.title,
      heading: existingSection?.heading || fallbackFooter.heading,
      subheading: parsed.data.subheading,
      body_json: nextBody,
      sort_order: existingSection?.sort_order ?? fallbackFooter.sort_order,
      is_visible: existingSection?.is_visible ?? true,
      updated_by: user.id,
    },
    { onConflict: "section_key" }
  );

  if (upsertError) {
    redirect(
      `/admin?error=${encodeURIComponent(upsertError.message)}#footer-social`
    );
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  redirect("/admin?saved=footer#footer-social");
}
