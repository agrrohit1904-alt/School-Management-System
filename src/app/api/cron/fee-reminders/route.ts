import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { sendNotification } from "@/lib/notifications";
import { FeeStatus, NotificationType, Role } from "@prisma/client";

async function isAuthorized(request: NextRequest): Promise<boolean> {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  const session = await requireRole([Role.ADMIN]);
  return Boolean(session);
}

async function handleFeeReminders(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pendingFees = await prisma.feeRecord.findMany({
    where: {
      status: { in: [FeeStatus.PENDING, FeeStatus.OVERDUE] },
    },
    include: {
      student: { include: { class: true } },
    },
  });

  const logs = [];

  for (const fee of pendingFees) {
    const dueStr = fee.dueDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const message = `Jupiter Public School Fee Reminder: ${fee.title} of ₹${fee.amount.toLocaleString(
      "en-IN"
    )} for ${fee.student.name} (${fee.student.class.displayName}) is ${fee.status} (Due: ${dueStr}). We kindly request you to pay it on time.`;

    const log = await sendNotification({
      recipientName: fee.student.parentName,
      recipientPhone: fee.student.parentPhone,
      type: NotificationType.FEE_REMINDER,
      message,
      metadata: {
        feeId: fee.id,
        studentId: fee.studentId,
        amount: fee.amount,
        status: fee.status,
      },
    });
    logs.push(log);
  }

  return NextResponse.json({
    pendingCount: pendingFees.length,
    remindersSent: logs.length,
    notifications: logs,
  });
}

export async function GET(request: NextRequest) {
  return handleFeeReminders(request);
}

export async function POST(request: NextRequest) {
  return handleFeeReminders(request);
}
