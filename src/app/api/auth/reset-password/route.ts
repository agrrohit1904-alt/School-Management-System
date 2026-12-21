import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, verifyPassword } from "@/lib/auth";
import { sendNotification } from "@/lib/notifications";
import { NotificationType } from "@prisma/client";

const resetByPhoneSchema = z.object({
  mode: z.literal("FORGOT"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter your registered phone number"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

const changePasswordSchema = z.object({
  mode: z.literal("CHANGE"),
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.mode === "CHANGE") {
      const session = await getSession();
      if (!session) {
        return NextResponse.json({ error: "Please log in first" }, { status: 401 });
      }

      const parsed = changePasswordSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid input" },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({ where: { id: session.userId } });
      if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }

      const passwordHash = await hashPassword(parsed.data.newPassword);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });

      return NextResponse.json({ message: "Password updated successfully." });
    }

    // FORGOT / RESET via registered email + phone verification
    const parsed = resetByPhoneSchema.safeParse({ ...body, mode: "FORGOT" });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase().trim() },
    });

    if (!user || !user.phone) {
      return NextResponse.json(
        { error: "No account found matching that email and phone number" },
        { status: 404 }
      );
    }

    const normalize = (p: string) => p.replace(/[^\d]/g, "").slice(-10);
    if (normalize(user.phone) !== normalize(parsed.data.phone)) {
      return NextResponse.json(
        { error: "Registered phone number does not match our records" },
        { status: 403 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await sendNotification({
      recipientName: user.name,
      recipientPhone: user.phone,
      type: NotificationType.NOTICE,
      message: `Jupiter Public School Security Alert: Your portal password for ${user.email} was just reset. If this was not you, contact the school office immediately.`,
    });

    return NextResponse.json({
      message: "Password has been reset successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
