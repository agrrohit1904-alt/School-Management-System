import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateFeeReceiptPdf } from "@/lib/pdf";
import { FeeStatus, Role } from "@prisma/client";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const fee = await prisma.feeRecord.findUnique({
    where: { id },
    include: { student: { include: { class: true } } },
  });

  if (!fee) {
    return NextResponse.json({ error: "Fee record not found" }, { status: 404 });
  }
  if (session.role === Role.PARENT && fee.student.parentId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (fee.status !== FeeStatus.PAID) {
    return NextResponse.json({ error: "Receipt is only available for paid fees" }, { status: 400 });
  }

  const pdfBuffer = await generateFeeReceiptPdf({
    receiptNo: fee.receiptNo || `RCP-${fee.id.slice(-6).toUpperCase()}`,
    paidAt: (fee.paidAt || new Date()).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    studentName: fee.student.name,
    rollNumber: fee.student.rollNumber || "Pending",
    admissionNo: fee.student.admissionNo,
    className: fee.student.class.displayName,
    parentName: fee.student.parentName,
    parentPhone: fee.student.parentPhone,
    feeTitle: fee.title,
    month: fee.month,
    amount: fee.amount,
    paymentMethod: fee.paymentMethod || "RAZORPAY",
    transactionId: fee.razorpayPaymentId || "N/A",
  });

  const fileName = `FeeReceipt_${fee.receiptNo || fee.id}.pdf`;
  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
