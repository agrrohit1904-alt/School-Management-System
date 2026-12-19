import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { marksEntrySchema } from "@/lib/validations";
import { Role } from "@prisma/client";

function calculateGrade(marks: number, maxMarks: number): string {
  const pct = (marks / maxMarks) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 35) return "D";
  return "F";
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== Role.PARENT) {
    return NextResponse.json(
      { error: "Only logged-in parents can view their ward's results" },
      { status: session ? 403 : 401 }
    );
  }

  const studentId = request.nextUrl.searchParams.get("studentId")?.trim();
  const examTerm = request.nextUrl.searchParams.get("examTerm")?.trim();

  if (!studentId || !examTerm) {
    return NextResponse.json(
      { error: "studentId and examTerm are required" },
      { status: 400 }
    );
  }

  const student = await prisma.student.findFirst({
    where: { id: studentId, parentId: session.userId },
    include: {
      class: true,
      examResults: {
        where: { examTerm },
        orderBy: { subject: "asc" },
      },
    },
  });

  if (!student) {
    return NextResponse.json(
      { error: "Student not found for your parent account" },
      { status: 404 }
    );
  }

  if (student.examResults.length === 0) {
    return NextResponse.json(
      { error: `No results published for ${examTerm} (${student.name})` },
      { status: 404 }
    );
  }

  const totalObtained = student.examResults.reduce((sum, r) => sum + r.marksObtained, 0);
  const totalMax = student.examResults.reduce((sum, r) => sum + r.maxMarks, 0);
  const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const anyFail = student.examResults.some((r) => (r.marksObtained / r.maxMarks) * 100 < 35);
  const overallGrade = calculateGrade(totalObtained, totalMax);

  return NextResponse.json({
    student: {
      id: student.id,
      name: student.name,
      rollNumber: student.rollNumber,
      admissionNo: student.admissionNo,
      className: student.class.displayName,
      parentName: student.parentName,
      dob: student.dob,
    },
    examTerm,
    subjects: student.examResults,
    summary: {
      totalObtained,
      totalMax,
      percentage: Number(percentage.toFixed(1)),
      overallGrade,
      resultStatus: anyFail ? "FAIL" : "PASS",
    },
  });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.TEACHER, Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = marksEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid marks payload" },
        { status: 400 }
      );
    }

    const { studentId, examTerm, entries } = parsed.data;

    await prisma.$transaction(
      entries.map((entry) => {
        const grade = calculateGrade(entry.marksObtained, entry.maxMarks);
        return prisma.examResult.upsert({
          where: {
            studentId_examTerm_subject: {
              studentId,
              examTerm,
              subject: entry.subject.trim(),
            },
          },
          update: {
            marksObtained: entry.marksObtained,
            maxMarks: entry.maxMarks,
            grade,
            remarks: entry.remarks || (entry.marksObtained >= 85 ? "Excellent" : "Good"),
          },
          create: {
            studentId,
            examTerm,
            subject: entry.subject.trim(),
            marksObtained: entry.marksObtained,
            maxMarks: entry.maxMarks,
            grade,
            remarks: entry.remarks || (entry.marksObtained >= 85 ? "Excellent" : "Good"),
          },
        });
      })
    );

    return NextResponse.json({ saved: entries.length });
  } catch (error) {
    console.error("Save marks error:", error);
    return NextResponse.json({ error: "Failed to save marks" }, { status: 500 });
  }
}
