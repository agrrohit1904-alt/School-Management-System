import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { admissionSchema } from "@/lib/validations";
import { hashPassword, requireRole } from "@/lib/auth";
import { sendNotification } from "@/lib/notifications";
import { NotificationType, Role } from "@prisma/client";

async function generateNextApplicationNo(): Promise<string> {
  const latest = await prisma.admissionApplication.findMany({
    select: { applicationNo: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  let maxNum = 147;
  for (const row of latest) {
    const match = row.applicationNo.match(/GVS-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GVS-${String(maxNum + 1).padStart(4, "0")}`;
}

export async function GET() {
  const session = await requireRole([Role.ADMIN]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const applications = await prisma.admissionApplication.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ applications });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = admissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form data" },
        { status: 400 }
      );
    }

    const applicationNo = await generateNextApplicationNo();
    const passwordHash = await hashPassword(parsed.data.password);
    const application = await prisma.admissionApplication.create({
      data: {
        applicationNo,
        studentName: parsed.data.studentName.trim(),
        classApplying: parsed.data.classApplying.trim(),
        dob: new Date(parsed.data.dob),
        parentName: parsed.data.parentName.trim(),
        parentPhone: parsed.data.parentPhone.trim(),
        parentEmail: parsed.data.parentEmail.toLowerCase().trim(),
        passwordHash,
        address: parsed.data.address.trim(),
      },
    });

    // Trigger instant WhatsApp confirmation
    const message = `Welcome to Jupiter Public School! Admission application for ${application.studentName} (${application.classApplying}) has been received. Application No: ${application.applicationNo}. Our admissions team will review it shortly.`;

    const notification = await sendNotification({
      recipientName: application.parentName,
      recipientPhone: application.parentPhone,
      type: NotificationType.ADMISSION,
      message,
      metadata: { applicationNo: application.applicationNo },
    });

    return NextResponse.json({ application, notification }, { status: 201 });
  } catch (error) {
    console.error("Admission submit error:", error);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}
