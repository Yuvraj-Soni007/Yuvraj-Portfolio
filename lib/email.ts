import { Resend } from "resend";
import nodemailer from "nodemailer";
import { getContactReceiverEmail, isConfiguredValue } from "@/lib/env";

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isResendConfigured(): boolean {
  return isConfiguredValue(process.env.RESEND_API_KEY);
}

function isSmtpConfigured(): boolean {
  return (
    isConfiguredValue(process.env.EMAIL_HOST) &&
    isConfiguredValue(process.env.EMAIL_USER) &&
    isConfiguredValue(process.env.EMAIL_PASS)
  );
}

export function getEmailConfigStatus() {
  const resend = isResendConfigured();
  const smtp = isSmtpConfigured();
  return {
    configured: resend || smtp,
    resendConfigured: resend,
    smtpConfigured: smtp,
    receiverEmail: getContactReceiverEmail(),
  };
}

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface EmailSendResult {
  success: boolean;
  provider: "resend" | "smtp" | "none";
  id?: string;
  error?: string;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  replyTo,
}: EmailPayload): Promise<EmailSendResult> {
  const errors: string[] = [];

  if (isResendConfigured()) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY!.trim());
      const fromAddress =
        isConfiguredValue(process.env.EMAIL_FROM)
          ? process.env.EMAIL_FROM.trim()
          : "Yuvraj Portfolio <onboarding@resend.dev>";

      const response = await resend.emails.send({
        from: fromAddress,
        to,
        subject,
        html,
        text,
        replyTo,
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      return {
        success: true,
        provider: "resend",
        id: response.data?.id,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Resend dispatch failed";
      errors.push(`Resend: ${msg}`);
      console.warn("Resend dispatch failed, attempting SMTP fallback:", msg);
    }
  }

  if (isSmtpConfigured()) {
    try {
      const port = parseInt(process.env.EMAIL_PORT || "465", 10);
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST!.trim(),
        port,
        secure: port === 465,
        auth: {
          user: process.env.EMAIL_USER!.trim(),
          pass: process.env.EMAIL_PASS!.trim(),
        },
      });

      const fromAddress = isConfiguredValue(process.env.EMAIL_FROM)
        ? process.env.EMAIL_FROM.trim()
        : `"Yuvraj Portfolio" <${process.env.EMAIL_USER!.trim()}>`;

      const info = await transporter.sendMail({
        from: fromAddress,
        to,
        replyTo,
        subject,
        text: text || html.replace(/<[^>]*>?/gm, ""),
        html,
      });

      return {
        success: true,
        provider: "smtp",
        id: info.messageId,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP dispatch failed";
      errors.push(`SMTP: ${msg}`);
      console.warn("SMTP dispatch failed:", msg);
    }
  }

  if (errors.length === 0) {
    return {
      success: false,
      provider: "none",
      error: "No email provider configured (set RESEND_API_KEY or EMAIL_HOST/EMAIL_USER/EMAIL_PASS).",
    };
  }

  return {
    success: false,
    provider: "none",
    error: errors.join(" | "),
  };
}

export async function sendContactNotificationEmail(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
  contactId?: string;
}): Promise<EmailSendResult> {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replace(/\n/g, "<br/>");
  const receiver = getContactReceiverEmail();

  const html = `
    <div style="background:#050509;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#F5F5FF;">
      <div style="max-width:600px;margin:0 auto;background:#0B0B18;border:1px solid #191930;border-radius:16px;overflow:hidden;">
        <div style="padding:20px 24px;border-bottom:1px solid #191930;background:linear-gradient(90deg,rgba(139,92,246,0.18),rgba(38,139,255,0.14));">
          <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#21D4FD;font-weight:700;">Portfolio Contact Alert</div>
          <h2 style="margin:6px 0 0;font-size:20px;color:#F5F5FF;">${safeSubject}</h2>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;font-size:14px;color:#A1A1B5;"><strong style="color:#F5F5FF;">From:</strong> ${safeName} (&lt;${safeEmail}&gt;)</p>
          ${params.contactId ? `<p style="margin:0 0 16px;font-size:12px;color:#8585A3;">Record ID: ${escapeHtml(params.contactId)}</p>` : ""}
          <div style="background:#050509;border:1px solid #191930;border-left:3px solid #8B5CF6;border-radius:10px;padding:16px;font-size:14px;line-height:1.6;color:#E4E4F5;">
            ${safeMessage}
          </div>
          <p style="margin:20px 0 0;font-size:12px;color:#A1A1B5;">Hit <strong>Reply</strong> in your email client to respond directly to ${safeEmail}.</p>
        </div>
      </div>
    </div>
  `;

  const text = [
    `New Portfolio Contact Message`,
    `From: ${params.name} <${params.email}>`,
    `Subject: ${params.subject}`,
    params.contactId ? `Record ID: ${params.contactId}` : "",
    ``,
    params.message,
  ]
    .filter(Boolean)
    .join("\n");

  return sendEmail({
    to: receiver,
    replyTo: params.email,
    subject: `[Portfolio] ${params.subject} — from ${params.name}`,
    html,
    text,
  });
}
