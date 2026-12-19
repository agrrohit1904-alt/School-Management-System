import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Role } from "@prisma/client";

function isValidPhotoUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.startsWith("data:image/")) {
    return (
      /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) &&
      value.length <= 2_000_000
    );
  }
  return /^https:\/\/.+/.test(value) && value.length <= 1000;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      class: true,
      fees: { select: { amount: true, status: true } },
      attendances: { select: { status: true } },
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  if (session.role === Role.PARENT && student.parentId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ student });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (session.role === Role.PARENT && student.parentId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (session.role === Role.TEACHER) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const data: {
      photoUrl?: string | null;
      name?: string;
      gender?: string | null;
      dob?: Date;
      parentPhone?: string;
    } = {};

    if (body.photoUrl !== undefined) {
      if (body.photoUrl === null || body.photoUrl === "") {
        data.photoUrl = null;
      } else if (isValidPhotoUrl(body.photoUrl)) {
        data.photoUrl = body.photoUrl;
      } else {
        return NextResponse.json(
          { error: "Invalid image. Upload a PNG/JPG/WEBP under 1.5MB." },
          { status: 400 }
        );
      }
    }

    if (session.role === Role.ADMIN) {
      if (typeof body.name === "string" && body.name.trim().length >= 2) {
        data.name = body.name.trim();
      }
      if (typeof body.gender === "string") {
        data.gender = body.gender.trim() || null;
      }
      if (typeof body.dob === "string" && body.dob) {
        data.dob = new Date(body.dob);
      }
      if (typeof body.parentPhone === "string" && body.parentPhone.trim()) {
        data.parentPhone = body.parentPhone.trim();
      }
    }

    const updated = await prisma.student.update({
      where: { id },
      data,
      include: { class: true },
    });

    return NextResponse.json({ student: updated });
  } catch (error) {
    console.error("Update student profile error:", error);
    return NextResponse.json({ error: "Failed to update student profile" }, { status: 500 });
  }
}
