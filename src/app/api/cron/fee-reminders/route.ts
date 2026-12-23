import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { FeeStatus, Role } from "@prisma/client";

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
    select: { id: true },
  });

  return NextResponse.json({
    pendingCount: pendingFees.length,
  });
}

export async function GET(request: NextRequest) {
  return handleFeeReminders(request);
}

export async function POST(request: NextRequest) {
  return handleFeeReminders(request);
}
