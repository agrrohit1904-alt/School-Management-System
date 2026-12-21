import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireRole } from "@/lib/auth";
import { sendNotification } from "@/lib/notifications";
import { AdmissionStatus, FeeStatus, NotificationType, Role } from "@prisma/client";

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
    const body = await request.json();
    const action = body.action as "APPROVE" | "REJECT";
    const remarks = typeof body.remarks === "string" ? body.remarks : undefined;

    if (action !== "APPROVE" && action !== "REJECT") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const application = await prisma.admissionApplication.findUnique({ where: { id } });
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    if (application.status !== AdmissionStatus.PENDING) {
      return NextResponse.json(
        { error: `Application is already ${application.status}` },
        { status: 400 }
      );
    }

    if (action === "REJECT") {
      const updated = await prisma.admissionApplication.update({
        where: { id },
        data: {
          status: AdmissionStatus.REJECTED,
          remarks: remarks || "Application not approved for this session.",
          reviewedAt: new Date(),
        },
      });

      await sendNotification({
        recipientName: application.parentName,
        recipientPhone: application.parentPhone,
        type: NotificationType.ADMISSION,
        message: `Jupiter Public School: Update on Application ${application.applicationNo} for ${application.studentName}. Status: Not Approved. ${remarks || "Please contact the school office for details."}`,
      });

      return NextResponse.json({ application: updated });
    }

    // APPROVE: Enroll student + create Parent user + initial fee record
    const result = await prisma.$transaction(async (tx) => {
      const updatedApp = await tx.admissionApplication.update({
        where: { id },
        data: {
          status: AdmissionStatus.APPROVED,
          remarks: remarks || "Approved and enrolled.",
          reviewedAt: new Date(),
        },
      });

      // Find or create parent user
      let parentUser = await tx.user.findUnique({
        where: { email: application.parentEmail.toLowerCase() },
      });
      let createdNewParent = false;

      if (!parentUser) {
        const chosenHash =
          application.passwordHash || (await hashPassword("Parent@123"));
        parentUser = await tx.user.create({
          data: {
            email: application.parentEmail.toLowerCase(),
            name: application.parentName,
            phone: application.parentPhone,
            passwordHash: chosenHash,
            role: Role.PARENT,
          },
        });
        createdNewParent = true;
      }

      // Find matching class (by name prefix e.g. "Class 5" -> "Class 5-A")
      let targetClass = await tx.class.findFirst({
        where: {
          OR: [
            { name: application.classApplying },
            { displayName: application.classApplying },
          ],
        },
      });

      if (!targetClass) {
        targetClass = await tx.class.findFirst({ orderBy: { gradeLevel: "asc" } });
      }
      if (!targetClass) {
        throw new Error("No classes configured in database");
      }

      // Generate next admissionNo (rollNumber is assigned alphabetically after admissions close)
      const studentCount = await tx.student.count();
      const admissionNo = `GVS-2026-${String(studentCount + 1).padStart(3, "0")}`;

      const student = await tx.student.create({
        data: {
          rollNumber: null,
          admissionNo,
          name: application.studentName,
          dob: application.dob,
          classId: targetClass.id,
          parentId: parentUser.id,
          parentName: application.parentName,
          parentPhone: application.parentPhone,
          parentEmail: application.parentEmail,
        },
      });

      // Create initial tuition fee record
      const now = new Date();
      const monthName = now.toLocaleString("en-US", { month: "long", year: "numeric" });
      const dueDate = new Date(now.getFullYear(), now.getMonth(), 15);
      await tx.feeRecord.create({
        data: {
          studentId: student.id,
          title: `Admission & Tuition Fee - ${monthName}`,
          month: monthName,
          amount: targetClass.monthlyFee,
          dueDate,
          status: FeeStatus.PENDING,
        },
      });

      return { updatedApp, student, targetClass, parentUser, createdNewParent };
    });

    const credentialNote = result.createdNewParent
      ? application.passwordHash
        ? `Login at /login with Email: ${result.parentUser.email} and the password you created during admission.`
        : `Login at /login with Email: ${result.parentUser.email} | Temp Password: Parent@123`
      : `Login at /login with your existing Parent account (${result.parentUser.email}).`;

    await sendNotification({
      recipientName: application.parentName,
      recipientPhone: application.parentPhone,
      type: NotificationType.ADMISSION,
      message: `Congratulations! ${application.studentName} is ADMITTED to Jupiter Public School (${result.targetClass.displayName}). Admission No: ${result.student.admissionNo}. Roll numbers will be assigned in alphabetical order once admissions close. ${credentialNote}`,
      metadata: {
        applicationNo: application.applicationNo,
        admissionNo: result.student.admissionNo,
      },
    });

    return NextResponse.json({
      application: result.updatedApp,
      student: result.student,
    });
  } catch (error) {
    console.error("Admission review error:", error);
    return NextResponse.json({ error: "Failed to process admission" }, { status: 500 });
  }
}
