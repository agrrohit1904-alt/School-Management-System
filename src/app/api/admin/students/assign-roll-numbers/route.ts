import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

/**
 * POST /api/admin/students/assign-roll-numbers
 * Closes admissions phase and assigns sequential roll numbers (1001, 1002, ...)
 * ordered by Class gradeLevel and then strictly Alphabetically (A-Z) by Student Name.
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

    // Sort by Class gradeLevel ascending, then Student Name alphabetically (A-Z)
    const sorted = [...students].sort((a, b) => {
      if (a.class.gradeLevel !== b.class.gradeLevel) {
        return a.class.gradeLevel - b.class.gradeLevel;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

    await prisma.$transaction(async (tx) => {
      // Clear existing roll numbers first to avoid unique constraint collisions
      await tx.student.updateMany({ data: { rollNumber: null } });

      for (let i = 0; i < sorted.length; i++) {
        const rollNumber = String(1001 + i);
        await tx.student.update({
          where: { id: sorted[i].id },
          data: { rollNumber },
        });
      }
    });

    const updated = await prisma.student.findMany({
      include: { class: true },
      orderBy: [{ class: { gradeLevel: "asc" } }, { rollNumber: "asc" }],
    });

    return NextResponse.json({
      assignedCount: sorted.length,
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
