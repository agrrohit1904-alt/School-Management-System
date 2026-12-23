import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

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

    return NextResponse.json(
      {
        message: "Enquiry submitted! Our admissions desk will contact you shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enquiry submit error:", error);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
