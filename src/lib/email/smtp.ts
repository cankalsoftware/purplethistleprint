import nodemailer from "nodemailer";
import { getServerEnv } from "@/lib/env";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isSmtpConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
}

interface SendMailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export async function sendMail({
  to,
  subject,
  text,
  html,
}: SendMailInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const env = getServerEnv();
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return {
      ok: false,
      error:
        "SMTP email settings (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });

    await transporter.sendMail({
      from: env.emailFrom,
      replyTo: env.emailFrom,
      to,
      subject,
      text,
      html,
    });

    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to dispatch SMTP email.";
    return { ok: false, error: message };
  }
}

interface SendDeletionConfirmationInput {
  to: string;
  fullName?: string | null;
  confirmUrl: string;
  referenceCode: string;
  expiresHours: number;
}

export async function sendAccountDeletionConfirmationEmail({
  to,
  fullName,
  confirmUrl,
  referenceCode,
  expiresHours,
}: SendDeletionConfirmationInput) {
  const greetingName = fullName?.trim() ? fullName.trim() : "Customer";
  const safeName = escapeHtml(greetingName);
  const safeRef = escapeHtml(referenceCode);
  const safeUrl = escapeHtml(confirmUrl);

  const subject = `Confirm permanent deletion of your Purple Thistle Print account (${referenceCode})`;

  const text = [
    `Hello ${greetingName},`,
    "",
    "We received a request to permanently delete your Purple Thistle Print account along with all stored orders, photographs, wording, PDF proofs, and messages.",
    "",
    `Erasure Reference: ${referenceCode}`,
    `This link expires in ${expiresHours} hours.`,
    "",
    "To review and permanently confirm account deletion, open the link below:",
    confirmUrl,
    "",
    "If you did not request this deletion, ignore this email or cancel the request inside your Member Portal (/account/privacy). Your data will remain safe.",
    "",
    "Note: Under UK GDPR Article 5(2) accountability rules, a minimal cryptographic confirmation log of this request and completion timestamp is retained securely for 12 months while all personal files and account records are erased immediately.",
    "",
    "With care,",
    "Purple Thistle Print · Bearsden & Glasgow",
    "Tel: 07770 677150 · Email: sales@purplethistleprint.com",
  ].join("\n");

  const html = `
    <div style="font-family: Georgia, serif; background-color: #faf7f2; padding: 32px 16px; color: #1f1924;">
      <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e7dfec; border-radius: 16px; padding: 32px;">
        <p style="font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #5b3765; margin: 0 0 8px;">Purple Thistle Print · UK GDPR Data Rights</p>
        <h1 style="font-size: 24px; color: #2a1830; margin: 0 0 16px;">Confirm Account &amp; Data Deletion</h1>
        <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; color: #3d3544;">Hello ${safeName},</p>
        <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; color: #3d3544;">
          We received a request to permanently erase your Member account along with all stored orders, uploaded family photographs, wording, PDF proofs, and messages.
        </p>
        <p style="font-family: system-ui, sans-serif; font-size: 13px; background: #f8f4fb; border-radius: 10px; padding: 12px 14px; color: #2a1830;">
          <strong>Erasure Reference:</strong> ${safeRef}<br />
          <strong>Link Validity:</strong> ${expiresHours} hours
        </p>
        <p style="margin: 24px 0;">
          <a href="${safeUrl}" style="display: inline-block; background-color: #462552; color: #ffffff; text-decoration: none; font-family: system-ui, sans-serif; font-size: 14px; font-weight: 600; padding: 13px 22px; border-radius: 10px;">
            Review &amp; Confirm Permanent Deletion
          </a>
        </p>
        <p style="font-family: system-ui, sans-serif; font-size: 13px; line-height: 1.6; color: #675c70;">
          If the button does not open, copy this link into your browser:<br />
          <span style="word-break: break-all;">${safeUrl}</span>
        </p>
        <hr style="border: none; border-top: 1px solid #ece6f0; margin: 24px 0;" />
        <p style="font-family: system-ui, sans-serif; font-size: 12px; line-height: 1.6; color: #675c70;">
          If you did not request this, you may safely ignore this email or cancel inside <strong>My Account &rarr; Privacy &amp; Data</strong>.
          Once confirmed, all personal files and account records are permanently deleted immediately; only a minimal compliance confirmation record (reference, masked email, and timestamp) is kept for 12 months under UK GDPR Article 5(2).
        </p>
        <p style="font-family: system-ui, sans-serif; font-size: 12px; color: #462552; margin-top: 16px;">
          Purple Thistle Print · Bearsden &amp; Glasgow · Tel: 07770 677150 · Reply to this email for support
        </p>
      </div>
    </div>
  `;

  return sendMail({ to, subject, text, html });
}

interface SendDeletionCompletedInput {
  to: string;
  referenceCode: string;
  completedAtIso: string;
  erasedSummary: {
    orders: number;
    uploadFiles: number;
    proofFiles: number;
  };
}

export async function sendAccountDeletionCompletedEmail({
  to,
  referenceCode,
  completedAtIso,
  erasedSummary,
}: SendDeletionCompletedInput) {
  const safeRef = escapeHtml(referenceCode);
  const safeDate = escapeHtml(completedAtIso);

  const subject = `Account & data erasure completed (${referenceCode}) — Purple Thistle Print`;

  const text = [
    "Hello,",
    "",
    "This email confirms that your Purple Thistle Print account and personal data have been permanently erased in accordance with UK GDPR Article 17.",
    "",
    `Erasure Confirmation Reference: ${referenceCode}`,
    `Completed At (UTC): ${completedAtIso}`,
    `Erased Orders: ${erasedSummary.orders}`,
    `Erased Uploaded Photographs & Documents: ${erasedSummary.uploadFiles}`,
    `Erased PDF Proofs: ${erasedSummary.proofFiles}`,
    "",
    "As set out in our Privacy Policy and Data Retention Schedule, a minimal non-personal confirmation receipt referencing this erasure will be retained in our compliance log for 12 months before automatic expiry.",
    "",
    "If you have any questions, simply reply to this email or call 07770 677150.",
    "",
    "Purple Thistle Print · Bearsden & Glasgow",
  ].join("\n");

  const html = `
    <div style="font-family: Georgia, serif; background-color: #faf7f2; padding: 32px 16px; color: #1f1924;">
      <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e7dfec; border-radius: 16px; padding: 32px;">
        <p style="font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #5b3765; margin: 0 0 8px;">Purple Thistle Print · Erasure Receipt</p>
        <h1 style="font-size: 24px; color: #2a1830; margin: 0 0 16px;">Your Account &amp; Data Have Been Erased</h1>
        <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; color: #3d3544;">
          This message is your official confirmation under UK GDPR Article 17 that your Member profile, login credentials, orders, uploaded photographs, wording, PDF proofs, and order messages have been permanently deleted.
        </p>
        <div style="font-family: system-ui, sans-serif; font-size: 13px; background: #f8f4fb; border-radius: 10px; padding: 14px 16px; color: #2a1830; line-height: 1.7;">
          <strong>Confirmation Reference:</strong> ${safeRef}<br />
          <strong>Completed (UTC):</strong> ${safeDate}<br />
          <strong>Orders Removed:</strong> ${erasedSummary.orders}<br />
          <strong>Uploaded Photos/Docs Removed:</strong> ${erasedSummary.uploadFiles}<br />
          <strong>PDF Proofs Removed:</strong> ${erasedSummary.proofFiles}
        </div>
        <p style="font-family: system-ui, sans-serif; font-size: 12px; line-height: 1.6; color: #675c70; margin-top: 20px;">
          A minimal compliance proof record (referencing ${safeRef} and your masked email) is retained for 12 months under UK GDPR Article 5(2) accountability requirements, then purged automatically. Reply directly to this email if you ever need assistance.
        </p>
        <p style="font-family: system-ui, sans-serif; font-size: 12px; color: #462552; margin-top: 16px;">
          Purple Thistle Print · Bearsden &amp; Glasgow · Tel: 07770 677150
        </p>
      </div>
    </div>
  `;

  return sendMail({ to, subject, text, html });
}
