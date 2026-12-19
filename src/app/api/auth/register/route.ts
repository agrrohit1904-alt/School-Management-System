import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import {
  hashPassword,
  isHttpsRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mailer";
import { Role } from "@prisma/client";

const verifyRegisterSchema = registerSchema.extend({
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const step = body.step as "SEND_OTP" | "VERIFY_AND_CREATE" | undefined;

    if (step === "SEND_OTP") {
      const parsed = registerSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Validation failed" },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 }
        );
      }

      await prisma.otpVerification.updateMany({
        where: { email, purpose: "EMAIL_VERIFY", usedAt: null },
        data: { usedAt: new Date() },
      });

      const otp = String(crypto.randomInt(100000, 1000000));
      const otpHash = await bcrypt.hash(otp, 10);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

      await prisma.otpVerification.create({
        data: {
          email,
          otpHash,
          purpose: "EMAIL_VERIFY",
          expiresAt,
        },
      });

      const mailResult = await sendOtpEmail(email, otp, "EMAIL_VERIFY");
      if (!mailResult.sent) {
        return NextResponse.json(
          { error: mailResult.error || "Failed to send OTP email" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "6-digit OTP sent to your email. Valid for 5 minutes.",
      });
    }

    // VERIFY_AND_CREATE (default)
    const parsed = verifyRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details or OTP" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const record = await prisma.otpVerification.findFirst({
      where: { email, purpose: "EMAIL_VERIFY", usedAt: null },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      return NextResponse.json(
        { error: "No active OTP found. Please request a new OTP." },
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

    const passwordHash = await hashPassword(parsed.data.password);

    const [, user] = await prisma.$transaction([
      prisma.otpVerification.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.user.create({
        data: {
          name: parsed.data.name.trim(),
          email,
          emailVerified: true,
          phone: parsed.data.phone,
          passwordHash,
          role: parsed.data.role as Role,
        },
      }),
    ]);

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      { user: { id: user.id, email: user.email, name: user.name, role: user.role } },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
