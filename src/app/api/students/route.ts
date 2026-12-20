import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, requireRole } from "@/lib/auth";
import { FeeStatus, Role } from "@prisma/client";

const createStudentSchema = z.object({
  name: z.string().min(2, "Student name is required"),
  classId: z.string().min(1, "Class is required"),
  rollNumber: z.string().optional(),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.string().optional(),
  parentName: z.string().min(2, "Parent name is required"),
  parentPhone: z
    .string()
    .regex(/^\+91[6-9]\d{9}$/, "Enter a valid WhatsApp number (+91XXXXXXXXXX)"),
  parentEmail: z.string().email("Valid parent email is required"),
  parentPassword: z.string().min(6, "Password must be at least 6 characters").optional(),
  createInitialFee: z.boolean().optional().default(true),
});

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const classId = request.nextUrl.searchParams.get("classId");

  if (session.role === Role.PARENT) {
    const students = await prisma.student.findMany({
      where: { parentId: session.userId },
      include: { class: true },
      orderBy: { rollNumber: "asc" },
    });
    return NextResponse.json({ students });
  }

  const students = await prisma.student.findMany({
    where: classId ? { classId } : undefined,
    include: { class: true },
    orderBy: [{ class: { gradeLevel: "asc" } }, { rollNumber: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ students });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createStudentSchema.safeParse({
      ...body,
      rollNumber: body.rollNumber?.trim() || undefined,
      parentPassword: body.parentPassword?.trim() || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid student data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const targetClass = await prisma.class.findUnique({ where: { id: d.classId } });
    if (!targetClass) {
      return NextResponse.json({ error: "Selected class not found" }, { status: 404 });
    }

    if (d.rollNumber) {
      const dup = await prisma.student.findFirst({
        where: { classId: d.classId, rollNumber: d.rollNumber },
      });
      if (dup) {
        return NextResponse.json(
          { error: `Roll No ${d.rollNumber} already exists in ${targetClass.displayName}` },
          { status: 409 }
        );
      }
    }

    const student = await prisma.$transaction(async (tx) => {
      const email = d.parentEmail.toLowerCase().trim();
      let parentUser = await tx.user.findUnique({ where: { email } });

      if (!parentUser) {
        const passwordHash = await hashPassword(d.parentPassword || "Parent@123");
        parentUser = await tx.user.create({
          data: {
            email,
            name: d.parentName.trim(),
            phone: d.parentPhone.trim(),
            passwordHash,
            role: Role.PARENT,
          },
        });
      }

      const count = await tx.student.count();
      const admissionNo = `GVS-2026-${String(count + 1).padStart(3, "0")}`;

      const created = await tx.student.create({
        data: {
          name: d.name.trim(),
          classId: d.classId,
          rollNumber: d.rollNumber || null,
          admissionNo,
          dob: new Date(d.dob),
          gender: d.gender?.trim() || null,
          parentId: parentUser.id,
          parentName: d.parentName.trim(),
          parentPhone: d.parentPhone.trim(),
          parentEmail: email,
        },
        include: { class: true },
      });

      if (d.createInitialFee) {
        const now = new Date();
        const monthName = now.toLocaleString("en-US", { month: "long", year: "numeric" });
        const dueDate = new Date(now.getFullYear(), now.getMonth(), 15);
        await tx.feeRecord.create({
          data: {
            studentId: created.id,
            title: `Tuition Fee - ${monthName}`,
            month: monthName,
            amount: targetClass.monthlyFee,
            dueDate,
            status: FeeStatus.PENDING,
          },
        });
      }

      return created;
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (error) {
    console.error("Create student error:", error);
    return NextResponse.json({ error: "Failed to add student" }, { status: 500 });
  }
}
