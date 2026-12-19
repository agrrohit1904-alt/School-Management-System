import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Role } from "@prisma/client";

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
    orderBy: [{ class: { gradeLevel: "asc" } }, { rollNumber: "asc" }],
  });
  return NextResponse.json({ students });
}
