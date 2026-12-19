import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { attendanceSubmitSchema } from "@/lib/validations";
import { AttendanceStatus, Role } from "@prisma/client";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const classId = request.nextUrl.searchParams.get("classId");
  const date = request.nextUrl.searchParams.get("date");
  const studentId = request.nextUrl.searchParams.get("studentId");

  if (session.role === Role.PARENT) {
    const records = await prisma.attendance.findMany({
      where: {
        student: { parentId: session.userId },
        ...(studentId ? { studentId } : {}),
      },
      include: { student: { include: { class: true } } },
      orderBy: { date: "desc" },
      take: 60,
    });
    return NextResponse.json({ records });
  }

  if (!classId || !date) {
    return NextResponse.json(
      { error: "classId and date query params are required" },
      { status: 400 }
    );
  }

  const students = await prisma.student.findMany({
    where: { classId },
    orderBy: { rollNumber: "asc" },
    include: {
      attendances: {
        where: { date },
      },
    },
  });

  return NextResponse.json({
    students: students.map((s) => ({
      id: s.id,
      rollNumber: s.rollNumber,
      name: s.name,
      parentName: s.parentName,
      parentPhone: s.parentPhone,
      status: s.attendances[0]?.status || null,
      notifiedAt: s.attendances[0]?.notifiedAt || null,
    })),
  });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.TEACHER, Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = attendanceSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid attendance data" },
        { status: 400 }
      );
    }

    const { classId, date, records } = parsed.data;

    await prisma.$transaction(
      records.map((rec) =>
        prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: rec.studentId,
              date,
            },
          },
          update: {
            status: rec.status as AttendanceStatus,
            markedById: session.userId,
          },
          create: {
            studentId: rec.studentId,
            classId,
            date,
            status: rec.status as AttendanceStatus,
            markedById: session.userId,
          },
        })
      )
    );

    return NextResponse.json({ saved: records.length, date, classId });
  } catch (error) {
    console.error("Save attendance error:", error);
    return NextResponse.json({ error: "Failed to save attendance" }, { status: 500 });
  }
}
