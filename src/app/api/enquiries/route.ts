import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendNotification } from "@/lib/notifications";
import { NotificationType } from "@prisma/client";
import { buildWhatsAppDeepLink } from "@/lib/whatsapp-link";

const enquirySchema = z.object({
  studentName: z.string().min(2, "Student name is required"),
  parentName: z.string().min(2, "Parent/Guardian name is required"),
  phone: z
    .string()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Please enter a valid email address"),
  classInterested: z.string().min(1, "Please select a class"),
  message: z.string().min(5, "Please enter a brief enquiry message"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry form data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const normalizedPhone = d.phone.startsWith("+91") ? d.phone : `+91${d.phone}`;

    const text = `New Admission Enquiry — Jupiter Public School:\nStudent: ${d.studentName} (${d.classInterested})\nParent: ${d.parentName}\nMobile: ${normalizedPhone}\nEmail: ${d.email}\nMessage: ${d.message}`;

    const notification = await sendNotification({
      recipientName: d.parentName,
      recipientPhone: normalizedPhone,
      type: NotificationType.ADMISSION,
      message: text,
      metadata: {
        kind: "ENQUIRY",
        studentName: d.studentName,
        classInterested: d.classInterested,
        email: d.email,
      },
    });

    const schoolWhatsAppLink = buildWhatsAppDeepLink("+919024155265", text);

    return NextResponse.json(
      {
        message: "Enquiry submitted! Our admissions desk will contact you shortly.",
        notification,
        schoolWhatsAppLink,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enquiry submit error:", error);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
