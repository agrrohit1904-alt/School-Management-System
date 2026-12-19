import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

/**
 * POST /api/admin/students/assign-roll-numbers
 * Closes admissions phase and assigns per-class sequential roll numbers (1, 2, 3, ...)
 * sorted strictly Alphabetically (A-Z) by Student Name within each class.
 */
export async function POST() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const students = await prisma.student.findMany({
      include: { class: true },
    });

    if (students.length === 0) {
      return NextResponse.json(
        { error: "No enrolled students found to assign roll numbers." },
        { status: 400 }
      );
    }

    // Group students by classId
    const byClass = new Map<string, typeof students>();
    for (const s of students) {
      const list = byClass.get(s.classId) || [];
      list.push(s);
      byClass.set(s.classId, list);
    }

    await prisma.$transaction(async (tx) => {
      // Clear existing roll numbers first to avoid unique constraint collisions
      await tx.student.updateMany({ data: { rollNumber: null } });

      for (const classStudents of byClass.values()) {
        // Sort alphabetically (A-Z) within this class
        classStudents.sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        );

        for (let i = 0; i < classStudents.length; i++) {
          await tx.student.update({
            where: { id: classStudents[i].id },
            data: { rollNumber: String(i + 1) },
          });
        }
      }
    });

    const updated = await prisma.student.findMany({
      include: { class: true },
      orderBy: [{ class: { gradeLevel: "asc" } }, { name: "asc" }],
    });

    return NextResponse.json({
      assignedCount: students.length,
      students: updated,
    });
  } catch (error) {
    console.error("Assign roll numbers error:", error);
    return NextResponse.json(
      { error: "Failed to assign alphabetical roll numbers" },
      { status: 500 }
    );
  }
}
