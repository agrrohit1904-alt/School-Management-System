import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

const createUpdateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Update text must be at least 3 characters")
    .max(200, "Update text must be under 200 characters"),
});

export async function GET() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const updates = await prisma.latestUpdate.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ updates });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update text" },
        { status: 400 }
      );
    }

    const update = await prisma.latestUpdate.create({
      data: {
        title: parsed.data.title,
        isActive: true,
      },
    });

    return NextResponse.json({ update }, { status: 201 });
  } catch (error) {
    console.error("Create latest update error:", error);
    return NextResponse.json({ error: "Failed to publish latest update" }, { status: 500 });
  }
}
