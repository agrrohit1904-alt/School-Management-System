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
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!user || !pass) {
    return {
      sent: false,
      error:
        "Gmail SMTP credentials (SMTP_USER and SMTP_PASS App Password) are not configured in .env.",
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: false, // STARTTLS on port 587
    requireTLS: true,
    auth: {
      user,
      pass,
    },
  });

  const subject =
    purpose === "RESET_PASSWORD"
      ? "Green Valley School — Password Reset OTP"
      : "Green Valley School — Email Verification OTP";

  const actionText =
    purpose === "RESET_PASSWORD" ? "reset your password" : "verify your email address";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #1d4ed8; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Green Valley School</h2>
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

  try {
    await transporter.sendMail({
      from: `"Green Valley School" <${from}>`,
      to: toEmail,
      subject,
      text: `Your Green Valley School OTP to ${actionText} is: ${otp}. It expires in 5 minutes.`,
      html,
    });
    return { sent: true };
  } catch (err: unknown) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Failed to send OTP email",
    };
  }
}
