import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const classes = await prisma.class.findMany({
    orderBy: { gradeLevel: "asc" },
    include: {
      _count: { select: { students: true } },
    },
  });
  return NextResponse.json({ classes });
}
