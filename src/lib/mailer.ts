import nodemailer from "nodemailer";

export interface SendOtpResult {
  sent: boolean;
  error?: string;
}

export async function sendOtpEmail(
  toEmail: string,
  otp: string,
  purpose: "EMAIL_VERIFY" | "RESET_PASSWORD"
): Promise<SendOtpResult> {
  const subject =
    purpose === "RESET_PASSWORD"
      ? "Jupiter Public School — Password Reset OTP"
      : "Jupiter Public School — Email Verification OTP";

  const actionText =
    purpose === "RESET_PASSWORD" ? "reset your password" : "verify your email address";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #1d4ed8; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Jupiter Public School</h2>
      </div>
      <div style="padding: 24px; color: #0f172a;">
        <p style="margin-top: 0; font-size: 14px;">Use the 6-digit OTP below to ${actionText}:</p>
        <div style="margin: 20px 0; padding: 16px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; text-align: center;">
          <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1e3a8a;">${otp}</span>
        </div>
        <p style="font-size: 13px; color: #475569; margin-bottom: 0;">
          This OTP is valid for <strong>5 minutes</strong> and can only be used once.
          If you did not request this, please ignore this email.
        </p>
      </div>
    </div>
  `;

  // 1. Brevo HTTPS API (Works on Render Free Tier over port 443; 300 free emails/day)
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail =
    process.env.SMTP_USER?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    "noreply@greenvalley.edu";

  if (brevoKey) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Jupiter Public School", email: senderEmail },
          to: [{ email: toEmail }],
          subject,
          htmlContent: html,
        }),
      });
      if (!res.ok) {
        const errData = await res.text();
        return { sent: false, error: `Brevo API error: ${errData}` };
      }
      return { sent: true };
    } catch (err: unknown) {
      return {
        sent: false,
        error: err instanceof Error ? err.message : "Brevo request failed",
      };
    }
  }

  // 2. Resend HTTPS API (Works on Render Free Tier over port 443)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM?.trim() || "Jupiter Public School <onboarding@resend.dev>",
          to: [toEmail],
          subject,
          html,
        }),
      });
      if (!res.ok) {
        const errData = await res.text();
        return { sent: false, error: `Resend API error: ${errData}` };
      }
      return { sent: true };
    } catch (err: unknown) {
      return {
        sent: false,
        error: err instanceof Error ? err.message : "Resend request failed",
      };
    }
  }

  // 3. Gmail SMTP (Port 587 STARTTLS - works locally & on paid servers; Render Free Tier blocks outbound SMTP)
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);

  if (!user || !pass) {
    return {
      sent: false,
      error:
        "Email service is not configured. Set BREVO_API_KEY / RESEND_API_KEY (for Render Free Tier) or SMTP_USER & SMTP_PASS.",
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from: `"Jupiter Public School" <${user}>`,
      to: toEmail,
      subject,
      text: `Your Jupiter Public School OTP to ${actionText} is: ${otp}. It expires in 5 minutes.`,
      html,
    });
    return { sent: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to send OTP email";
    if (msg.includes("ETIMEDOUT") || msg.includes("ECONNREFUSED") || msg.includes("Greeting never received")) {
      return {
        sent: false,
        error:
          "SMTP port 587 is blocked on Render Free Tier. Add BREVO_API_KEY (HTTPS) in Render Environment Variables to send OTPs.",
      };
    }
    return { sent: false, error: msg };
  }
}
