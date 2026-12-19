import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { AdmissionStatus, FeeStatus, Role } from "@prisma/client";

export async function GET() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayStr = new Date().toISOString().split("T")[0];

  const [
    totalStudents,
    pendingAdmissions,
    fees,
    todayAttendance,
    recentLogs,
    users,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.admissionApplication.count({ where: { status: AdmissionStatus.PENDING } }),
    prisma.feeRecord.findMany({ select: { amount: true, status: true } }),
    prisma.attendance.findMany({ where: { date: todayStr }, select: { status: true } }),
    prisma.notificationLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const collectedAmount = fees
    .filter((f) => f.status === FeeStatus.PAID)
    .reduce((sum, f) => sum + f.amount, 0);
  const pendingAmount = fees
    .filter((f) => f.status !== FeeStatus.PAID)
    .reduce((sum, f) => sum + f.amount, 0);

  const presentToday = todayAttendance.filter((a) => a.status === "PRESENT").length;
  const attendanceRate =
    todayAttendance.length > 0
      ? Math.round((presentToday / todayAttendance.length) * 100)
      : 100;

  return NextResponse.json({
    stats: {
      totalStudents,
      pendingAdmissions,
      collectedAmount,
      pendingAmount,
      attendanceRate,
      todayMarkedCount: todayAttendance.length,
    },
    recentLogs,
    users,
    currentUserId: session.userId,
  });
}
