import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [items, settings, notices] = await Promise.all([
      prisma.mediaItem.findMany({
        where: { isVisible: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.gallerySettings.findUnique({ where: { id: "default" } }),
      prisma.notice.findMany({
        where: { audience: { in: ["ALL", "CLASS_1_10"] } },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, title: true, createdAt: true },
      }),
    ]);

    return NextResponse.json({
      items,
      autoplaySpeedMs: settings?.autoplaySpeedMs ?? 3000,
      notices,
    });
  } catch (error) {
    console.error("Public gallery fetch error:", error);
    return NextResponse.json({
      items: [],
      autoplaySpeedMs: 3000,
      notices: [],
    });
  }
}
