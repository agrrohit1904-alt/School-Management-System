import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { createFeeSchema } from "@/lib/validations";
import { Role } from "@prisma/client";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const statusFilter = request.nextUrl.searchParams.get("status");

  const whereClause =
    session.role === Role.PARENT
      ? {
          student: { parentId: session.userId },
          ...(statusFilter ? { status: statusFilter as "PENDING" | "PAID" | "OVERDUE" } : {}),
        }
      : statusFilter
        ? { status: statusFilter as "PENDING" | "PAID" | "OVERDUE" }
        : {};

  const fees = await prisma.feeRecord.findMany({
    where: whereClause,
    include: {
      student: {
        include: { class: true },
      },
    },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
  });

  return NextResponse.json({ fees });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createFeeSchema.safeParse({
      ...body,
      amount: Number(body.amount),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid fee payload" },
        { status: 400 }
      );
    }

    const fee = await prisma.feeRecord.create({
      data: {
        studentId: parsed.data.studentId,
        title: parsed.data.title.trim(),
        month: parsed.data.month.trim(),
        amount: parsed.data.amount,
        dueDate: new Date(parsed.data.dueDate),
      },
      include: {
        student: { include: { class: true } },
      },
    });

    return NextResponse.json({ fee }, { status: 201 });
  } catch (error) {
    console.error("Create fee error:", error);
    return NextResponse.json({ error: "Failed to create fee record" }, { status: 500 });
  }
}
