import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function GET() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    status: "DISABLED",
    message: "WhatsApp Web (wwebjs) is paused for lightweight deployment. Use WhatsApp Deep Links or Twilio.",
  });
}

export async function POST() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(
    { error: "WhatsApp Web (wwebjs) is paused. Use WhatsApp Deep Links or Twilio." },
    { status: 503 }
  );
}
