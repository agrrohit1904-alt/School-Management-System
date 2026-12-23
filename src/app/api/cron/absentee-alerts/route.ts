import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { AttendanceStatus, Role } from "@prisma/client";

async function isAuthorized(request: NextRequest): Promise<boolean> {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  const session = await requireRole([Role.ADMIN, Role.TEACHER]);
  return Boolean(session);
}

async function handleAbsenteeAlerts(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let targetDate = new Date().toISOString().split("T")[0];
  let classId: string | undefined;

  if (request.method === "POST") {
    try {
      const body = await request.json();
      if (body.date) targetDate = body.date;
      if (body.classId) classId = body.classId;
    } catch {
      // Optional body
    }
  } else {
    targetDate = request.nextUrl.searchParams.get("date") || targetDate;
    classId = request.nextUrl.searchParams.get("classId") || undefined;
  }

  const absentees = await prisma.attendance.findMany({
    where: {
      date: targetDate,
      status: AttendanceStatus.ABSENT,
      ...(classId ? { classId } : {}),
    },
    include: {
      student: true,
      class: true,
    },
  });

  for (const record of absentees) {
    await prisma.attendance.update({
      where: { id: record.id },
      data: { notifiedAt: new Date() },
    });
  }

  return NextResponse.json({
    date: targetDate,
    absenteesCount: absentees.length,
  });
}

export async function GET(request: NextRequest) {
  return handleAbsenteeAlerts(request);
}

export async function POST(request: NextRequest) {
  return handleAbsenteeAlerts(request);
}
