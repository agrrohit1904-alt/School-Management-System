import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mailer";

const sendOtpSchema = z.object({
  action: z.literal("SEND"),
  email: z.string().email("Valid email is required"),
  purpose: z.enum(["EMAIL_VERIFY", "RESET_PASSWORD"]).default("RESET_PASSWORD"),
});

const verifyOtpSchema = z.object({
  action: z.literal("VERIFY"),
  email: z.string().email("Valid email is required"),
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
  purpose: z.enum(["EMAIL_VERIFY", "RESET_PASSWORD"]).default("RESET_PASSWORD"),
  newPassword: z.string().min(6, "Password must be at least 6 characters").optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === "SEND") {
      const parsed = sendOtpSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid request" },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase().trim();
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return NextResponse.json(
          { error: "No account found with this email address" },
          { status: 404 }
        );
      }

      // Invalidate any previous unused OTPs for this email & purpose
      await prisma.otpVerification.updateMany({
        where: { email, purpose: parsed.data.purpose, usedAt: null },
        data: { usedAt: new Date() },
      });

      // Generate random 6-digit OTP with 5-minute expiry
      const otp = String(crypto.randomInt(100000, 1000000));
      const otpHash = await bcrypt.hash(otp, 10);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

      await prisma.otpVerification.create({
        data: {
          email,
          otpHash,
          purpose: parsed.data.purpose,
          expiresAt,
        },
      });

      const mailResult = await sendOtpEmail(email, otp, parsed.data.purpose);
      if (!mailResult.sent) {
        return NextResponse.json(
          { error: mailResult.error || "Failed to send OTP via Gmail SMTP" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "6-digit OTP sent to your email. Valid for 5 minutes.",
      });
    }

    if (body.action === "VERIFY") {
      const parsed = verifyOtpSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid OTP input" },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase().trim();
      if (parsed.data.purpose === "RESET_PASSWORD" && !parsed.data.newPassword) {
        return NextResponse.json(
          { error: "New password is required" },
          { status: 400 }
        );
      }

      const record = await prisma.otpVerification.findFirst({
        where: {
          email,
          purpose: parsed.data.purpose,
          usedAt: null,
        },
        orderBy: { createdAt: "desc" },
      });

      if (!record) {
        return NextResponse.json(
          { error: "No active OTP found. Please request a new one." },
          { status: 400 }
        );
      }

      if (record.expiresAt < new Date()) {
        await prisma.otpVerification.update({
          where: { id: record.id },
          data: { usedAt: new Date() },
        });
        return NextResponse.json(
          { error: "OTP has expired (5-minute limit). Please request a new one." },
          { status: 400 }
        );
      }

      const matches = await bcrypt.compare(parsed.data.otp, record.otpHash);
      if (!matches) {
        return NextResponse.json({ error: "Invalid 6-digit OTP" }, { status: 400 });
      }

      // Mark OTP as used (invalidate) & mark email verified (+ update password if resetting)
      const updateData: { emailVerified: boolean; passwordHash?: string } = {
        emailVerified: true,
      };
      if (parsed.data.purpose === "RESET_PASSWORD" && parsed.data.newPassword) {
        updateData.passwordHash = await hashPassword(parsed.data.newPassword);
      }

      await prisma.$transaction([
        prisma.otpVerification.update({
          where: { id: record.id },
          data: { usedAt: new Date() },
        }),
        prisma.user.update({
          where: { email },
          data: updateData,
        }),
      ]);

      return NextResponse.json({
        message:
          parsed.data.purpose === "RESET_PASSWORD"
            ? "Email verified & password reset successfully! You can now sign in."
            : "Email verified successfully!",
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("OTP error:", error);
    return NextResponse.json({ error: "OTP processing failed" }, { status: 500 });
  }
}
