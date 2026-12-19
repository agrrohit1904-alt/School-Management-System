import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateReportCardPdf } from "@/lib/pdf";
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
    return NextResponse.json({ error: "Forbidden" }, { status: session ? 403 : 401 });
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

  if (!student || student.examResults.length === 0) {
    return NextResponse.json({ error: "Result not found" }, { status: 404 });
  }

  const totalObtained = student.examResults.reduce((s, r) => s + r.marksObtained, 0);
  const totalMax = student.examResults.reduce((s, r) => s + r.maxMarks, 0);
  const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const anyFail = student.examResults.some((r) => (r.marksObtained / r.maxMarks) * 100 < 35);

  const pdfBuffer = await generateReportCardPdf({
    studentName: student.name,
    rollNumber: student.rollNumber || "Pending",
    admissionNo: student.admissionNo,
    className: student.class.displayName,
    parentName: student.parentName,
    dob: student.dob.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    examTerm,
    subjects: student.examResults,
    totalObtained,
    totalMax,
    percentage,
    overallGrade: calculateGrade(totalObtained, totalMax),
    resultStatus: anyFail ? "FAIL" : "PASS",
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="ReportCard_${student.rollNumber || student.admissionNo}.pdf"`,
    },
  });
}
