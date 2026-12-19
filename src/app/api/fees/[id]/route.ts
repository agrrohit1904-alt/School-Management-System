import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { sendNotification } from "@/lib/notifications";
import { FeeStatus, NotificationType, Role } from "@prisma/client";

async function generateReceiptNo(): Promise<string> {
  const count = await prisma.feeRecord.count({ where: { status: FeeStatus.PAID } });
  return `RCP-2026-${String(count + 1).padStart(4, "0")}`;
}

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
    const { status } = await request.json();

    if (status !== "PAID" && status !== "PENDING") {
      return NextResponse.json(
        { error: "Status must be PAID (Received) or PENDING" },
        { status: 400 }
      );
    }

    const existing = await prisma.feeRecord.findUnique({
      where: { id },
      include: { student: { include: { class: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Fee record not found" }, { status: 404 });
    }

    if (status === "PAID") {
      const receiptNo = existing.receiptNo || (await generateReceiptNo());
      const updated = await prisma.feeRecord.update({
        where: { id },
        data: {
          status: FeeStatus.PAID,
          paidAt: new Date(),
          paymentMethod: "SCHOOL_OFFICE",
          receiptNo,
        },
        include: { student: { include: { class: true } } },
      });

      const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
      const receiptLink = `${baseUrl}/api/fees/${updated.id}/receipt`;

      await sendNotification({
        recipientName: updated.student.parentName,
        recipientPhone: updated.student.parentPhone,
        type: NotificationType.FEE_RECEIPT,
        message: `Fee Received: ₹${updated.amount.toLocaleString("en-IN")} for ${updated.student.name} (${updated.title}). Receipt No: ${receiptNo}. Download receipt: ${receiptLink}`,
        metadata: { feeId: updated.id, receiptNo },
      });

      return NextResponse.json({ fee: updated });
    }

    // Revert to PENDING
    const updated = await prisma.feeRecord.update({
      where: { id },
      data: {
        status: FeeStatus.PENDING,
        paidAt: null,
        paymentMethod: null,
        razorpayOrderId: null,
        razorpayPaymentId: null,
        receiptNo: null,
      },
      include: { student: { include: { class: true } } },
    });

    return NextResponse.json({ fee: updated });
  } catch (error) {
    console.error("Update fee status error:", error);
    return NextResponse.json({ error: "Failed to update fee status" }, { status: 500 });
  }
}
