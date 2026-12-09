"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDefaultPortalPath } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";
import { LEGAL_POLICY_VERSION } from "@/lib/legal/documents";
import { recordGdprConsent } from "@/lib/legal/gdpr";
import { logSecurityEvent, sanitizeNextPath } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/domain";

const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
  next: z.string().optional(),
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().optional(),
  companyName: z.string().trim().optional(),
  password: z.string().min(8, "Password must be at least 8 characters."),
  acceptTermsPrivacy: z.literal("on", {
    error: "Please accept the Terms & Conditions and Privacy Policy to continue.",
  }),
  acceptPhotoCommsConsent: z.literal("on", {
    error:
      "Please approve processing of your registration communications and uploaded photos.",
  }),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

const updatePasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function signInAction(formData: FormData): Promise<void> {
  if (!publicEnv.isSupabaseConfigured) {
    redirect("/login?reason=setup");
  }

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid login details.";
    redirect(`/login?error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?reason=setup");
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    const rawReason = error?.message ?? "unknown";
    logSecurityEvent("AUTH_SIGNIN_FAILED", { reason: rawReason });
    const friendlyMessage = rawReason.toLowerCase().includes("email not confirmed")
      ? "Please confirm your email address before signing in."
      : "Invalid email address or password.";
    redirect(`/login?error=${encodeURIComponent(friendlyMessage)}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  const role = (profile?.role as UserRole | undefined) ?? "MEMBER";
  const safeNext = sanitizeNextPath(parsed.data.next);
  redirect(safeNext ?? getDefaultPortalPath(role));
}

export async function signUpAction(formData: FormData): Promise<void> {
  if (!publicEnv.isSupabaseConfigured) {
    redirect("/register?reason=setup");
  }

  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    companyName: formData.get("companyName") || undefined,
    password: formData.get("password"),
    acceptTermsPrivacy: formData.get("acceptTermsPrivacy"),
    acceptPhotoCommsConsent: formData.get("acceptPhotoCommsConsent"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check your registration details.";
    redirect(`/register?error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/register?reason=setup");
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${publicEnv.siteUrl}/auth/callback`,
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone ?? "",
        company_name: parsed.data.companyName ?? "",
      },
    },
  });

  if (error) {
    redirect(`/register?error=${encodeURIComponent(error.message)}`);
  }

  await recordGdprConsent({
    userId: data.user?.id ?? null,
    email: parsed.data.email,
    consentType: "REGISTRATION",
    policyVersion: LEGAL_POLICY_VERSION,
    metadata: {
      acceptTermsPrivacy: true,
      acceptPhotoCommsConsent: true,
    },
  });

  if (data.session) {
    redirect("/account");
  }

  redirect(
    `/login?message=${encodeURIComponent(
      "Account created. Please check your email to confirm your address before signing in."
    )}`
  );
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login?message=" + encodeURIComponent("You have been signed out."));
}

export async function requestPasswordResetAction(
  formData: FormData
): Promise<void> {
  if (!publicEnv.isSupabaseConfigured) {
    redirect("/forgot-password?reason=setup");
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please enter a valid email address.";
    redirect(`/forgot-password?error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/forgot-password?reason=setup");
  }

  const redirectTo = `${publicEnv.siteUrl.replace(/\/+$/, "")}/auth/callback?next=/reset-password`;

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo }
  );

  if (error) {
    logSecurityEvent("AUTH_PASSWORD_RESET_ERROR", { reason: error.message });
  }

  // Always show the same confirmation message to prevent email enumeration.
  redirect("/forgot-password?sent=1");
}

export async function updatePasswordAction(
  formData: FormData
): Promise<void> {
  if (!publicEnv.isSupabaseConfigured) {
    redirect("/reset-password?reason=setup");
  }

  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check your new password.";
    redirect(`/reset-password?error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/reset-password?reason=setup");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/forgot-password?error=${encodeURIComponent(
        "Your password reset link has expired or is invalid. Please request a new one."
      )}`
    );
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    logSecurityEvent("AUTH_PASSWORD_UPDATE_FAILED", {
      userId: user.id,
      reason: error.message,
    });
    redirect(
      `/reset-password?error=${encodeURIComponent(
        "Unable to update your password. Please ensure it meets the minimum requirements."
      )}`
    );
  }

  await supabase.auth.signOut({ scope: "global" });

  redirect(
    `/login?message=${encodeURIComponent(
      "Your password has been updated. Please sign in with your new password."
    )}`
  );
}
