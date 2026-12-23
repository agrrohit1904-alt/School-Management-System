import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

const mediaItemSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["PHOTO", "VIDEO", "YOUTUBE"]).default("PHOTO"),
  url: z.string().min(1, "Media URL or file is required"),
  posterUrl: z.string().optional(),
  category: z.string().min(1).default("Campus Life"),
  eventDate: z.string().optional(),
  studentName: z.string().optional(),
  achievementBadge: z.string().optional(),
  isFeaturedHero: z.boolean().optional().default(false),
  isPortrait: z.boolean().optional().default(false),
  isVisible: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

export async function GET() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [items, settings] = await Promise.all([
    prisma.mediaItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.gallerySettings.findUnique({ where: { id: "default" } }),
  ]);

  return NextResponse.json({
    items,
    autoplaySpeedMs: settings?.autoplaySpeedMs ?? 4000,
  });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const rawItems = Array.isArray(body.items) ? body.items : [body];

    const created = [];
    for (const raw of rawItems) {
      const parsed = mediaItemSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid media item" },
          { status: 400 }
        );
      }

      const d = parsed.data;
      const item = await prisma.mediaItem.create({
        data: {
          title: d.title.trim(),
          description: d.description?.trim() || null,
          type: d.type,
          url: d.url.trim(),
          posterUrl: d.posterUrl?.trim() || null,
          category: d.category,
          eventDate: d.eventDate?.trim() || null,
          studentName: d.studentName?.trim() || null,
          achievementBadge: d.achievementBadge?.trim() || null,
          isFeaturedHero: d.isFeaturedHero,
          isPortrait: d.isPortrait,
          isVisible: d.isVisible,
          sortOrder: d.sortOrder,
        },
      });
      created.push(item);
    }

    return NextResponse.json({ items: created }, { status: 201 });
  } catch (error) {
    console.error("Create media error:", error);
    return NextResponse.json({ error: "Failed to save media" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { autoplaySpeedMs } = await request.json();
    const speed = Math.min(15000, Math.max(2000, Number(autoplaySpeedMs) || 4000));

    const settings = await prisma.gallerySettings.upsert({
      where: { id: "default" },
      update: { autoplaySpeedMs: speed },
      create: { id: "default", autoplaySpeedMs: speed },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Update gallery settings error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
