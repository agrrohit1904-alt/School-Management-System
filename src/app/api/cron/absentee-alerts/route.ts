import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { sendNotification } from "@/lib/notifications";
import { AttendanceStatus, NotificationType, Role } from "@prisma/client";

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

  const sentNotifications = [];
  for (const record of absentees) {
    const message = `Jupiter Public School Absentee Alert (${targetDate}): Your ward ${record.student.name} (${record.class.displayName}, Roll No: ${record.student.rollNumber}) was marked ABSENT today. Please contact the class teacher if unplanned.`;

    const log = await sendNotification({
      recipientName: record.student.parentName,
      recipientPhone: record.student.parentPhone,
      type: NotificationType.ABSENTEE_ALERT,
      message,
      metadata: {
        studentId: record.studentId,
        date: targetDate,
        className: record.class.displayName,
      },
    });

    await prisma.attendance.update({
      where: { id: record.id },
      data: { notifiedAt: new Date() },
    });

    sentNotifications.push(log);
  }

  return NextResponse.json({
    date: targetDate,
    absenteesCount: absentees.length,
    notificationsSent: sentNotifications.length,
    notifications: sentNotifications,
  });
}

export async function GET(request: NextRequest) {
  return handleAbsenteeAlerts(request);
}

export async function POST(request: NextRequest) {
  return handleAbsenteeAlerts(request);
}
