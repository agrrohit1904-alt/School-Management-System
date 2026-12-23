import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { noticeSchema } from "@/lib/validations";
import { NoticeChannel, Role } from "@prisma/client";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.role === Role.PARENT) {
    const children = await prisma.student.findMany({
      where: { parentId: session.userId },
      include: { class: true },
    });
    const classNames = children.map((c) => c.class.displayName);
    const grades = children.map((c) => c.class.gradeLevel);

    const allNotices = await prisma.notice.findMany({
      orderBy: { createdAt: "desc" },
      include: { createdBy: { select: { name: true } } },
    });

    const filtered = allNotices.filter((n) => {
      if (n.audience === "ALL") return true;
      if (n.audience === "CLASS_PG_UKG") return grades.some((g) => g <= 0);
      if (n.audience === "CLASS_1_10") return grades.some((g) => g >= 1 && g <= 10);
      if (n.audience === "CLASS_1_5") return grades.some((g) => g >= 1 && g <= 5);
      if (n.audience === "CLASS_6_10") return grades.some((g) => g >= 6 && g <= 10);
      return classNames.includes(n.audience);
    });

    return NextResponse.json({ notices: filtered });
  }

  const notices = await prisma.notice.findMany({
    orderBy: { createdAt: "desc" },
    include: { createdBy: { select: { name: true } } },
  });
  return NextResponse.json({ notices });
}

export async function POST(request: NextRequest) {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = noticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid notice payload" },
        { status: 400 }
      );
    }

    const { title, body: messageBody, audience, channel } = parsed.data;

    const notice = await prisma.notice.create({
      data: {
        title: title.trim(),
        body: messageBody.trim(),
        audience,
        channel: channel as NoticeChannel,
        createdById: session.userId,
      },
      include: { createdBy: { select: { name: true } } },
    });

    return NextResponse.json({ notice }, { status: 201 });
  } catch (error) {
    console.error("Broadcast notice error:", error);
    return NextResponse.json({ error: "Failed to broadcast notice" }, { status: 500 });
  }
}
