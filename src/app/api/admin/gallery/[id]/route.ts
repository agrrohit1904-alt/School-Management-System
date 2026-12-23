import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (typeof body.title === "string") data.title = body.title.trim();
    if (typeof body.description === "string") data.description = body.description.trim() || null;
    if (typeof body.category === "string") data.category = body.category;
    if (typeof body.eventDate === "string") data.eventDate = body.eventDate.trim() || null;
    if (typeof body.studentName === "string") data.studentName = body.studentName.trim() || null;
    if (typeof body.achievementBadge === "string") {
      data.achievementBadge = body.achievementBadge.trim() || null;
    }
    if (typeof body.isFeaturedHero === "boolean") data.isFeaturedHero = body.isFeaturedHero;
    if (typeof body.isPortrait === "boolean") data.isPortrait = body.isPortrait;
    if (typeof body.isVisible === "boolean") data.isVisible = body.isVisible;
    if (typeof body.sortOrder === "number") data.sortOrder = body.sortOrder;

    const updated = await prisma.mediaItem.update({
      where: { id },
      data,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("Update media error:", error);
    return NextResponse.json({ error: "Failed to update media item" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await prisma.mediaItem.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("Delete media error:", error);
    return NextResponse.json({ error: "Failed to delete media item" }, { status: 500 });
  }
}
