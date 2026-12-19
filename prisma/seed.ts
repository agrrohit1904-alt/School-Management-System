import { PrismaClient, Role, FeeStatus, AttendanceStatus, AdmissionStatus, NoticeChannel, NotificationType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function calculateGrade(marks: number, maxMarks = 100): string {
  const pct = (marks / maxMarks) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 35) return "D";
  return "F";
}

function formatDateISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

async function main() {
  console.log("Seeding Green Valley School database...");

  // Clear existing data in dependency order
  await prisma.notificationLog.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.examResult.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.feeRecord.deleteMany();
  await prisma.admissionApplication.deleteMany();
  await prisma.student.deleteMany();
  await prisma.class.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const teacherHash = await bcrypt.hash("Teacher@123", 10);
  const parentHash = await bcrypt.hash("Parent@123", 10);

  // 1. Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@greenvalley.edu",
      passwordHash: adminHash,
      name: "Dr. Vikram Mehta (Principal)",
      phone: "+919810000001",
      role: Role.ADMIN,
    },
  });

  const teacher1 = await prisma.user.create({
    data: {
      email: "teacher@greenvalley.edu",
      passwordHash: teacherHash,
      name: "Priya Sharma",
      phone: "+919810000002",
      role: Role.TEACHER,
    },
  });

  const teacher2 = await prisma.user.create({
    data: {
      email: "anita.verma@greenvalley.edu",
      passwordHash: teacherHash,
      name: "Anita Verma",
      phone: "+919810000003",
      role: Role.TEACHER,
    },
  });

  const parent1 = await prisma.user.create({
    data: {
      email: "parent@greenvalley.edu",
      passwordHash: parentHash,
      name: "Rajesh Kumar",
      phone: "+919876543210",
      role: Role.PARENT,
    },
  });

  const parent2 = await prisma.user.create({
    data: {
      email: "meera.patel@greenvalley.edu",
      passwordHash: parentHash,
      name: "Meera Patel",
      phone: "+919876543211",
      role: Role.PARENT,
    },
  });

  const parent3 = await prisma.user.create({
    data: {
      email: "suresh.nair@greenvalley.edu",
      passwordHash: parentHash,
      name: "Suresh Nair",
      phone: "+919876543212",
      role: Role.PARENT,
    },
  });

  // 2. Classes
  const class1A = await prisma.class.create({
    data: { name: "Class 1", section: "A", displayName: "Class 1-A", gradeLevel: 1, monthlyFee: 2000, teacherId: teacher2.id },
  });
  const class3A = await prisma.class.create({
    data: { name: "Class 3", section: "A", displayName: "Class 3-A", gradeLevel: 3, monthlyFee: 2200, teacherId: teacher2.id },
  });
  const class5A = await prisma.class.create({
    data: { name: "Class 5", section: "A", displayName: "Class 5-A", gradeLevel: 5, monthlyFee: 2500, teacherId: teacher1.id },
  });
  const class8A = await prisma.class.create({
    data: { name: "Class 8", section: "A", displayName: "Class 8-A", gradeLevel: 8, monthlyFee: 2800, teacherId: teacher1.id },
  });
  const class10A = await prisma.class.create({
    data: { name: "Class 10", section: "A", displayName: "Class 10-A", gradeLevel: 10, monthlyFee: 3200, teacherId: teacher1.id },
  });

  // 3. Students
  const studentsData = [
    {
      rollNumber: "1042",
      admissionNo: "GVS-2026-042",
      name: "Aarav Kumar",
      dob: new Date("2015-08-14"),
      gender: "Male",
      classId: class5A.id,
      parentId: parent1.id,
      parentName: parent1.name,
      parentPhone: parent1.phone!,
      parentEmail: parent1.email,
    },
    {
      rollNumber: "1043",
      admissionNo: "GVS-2026-043",
      name: "Diya Kumar",
      dob: new Date("2017-03-22"),
      gender: "Female",
      classId: class3A.id,
      parentId: parent1.id,
      parentName: parent1.name,
      parentPhone: parent1.phone!,
      parentEmail: parent1.email,
    },
    {
      rollNumber: "1044",
      admissionNo: "GVS-2026-044",
      name: "Ishaan Patel",
      dob: new Date("2015-11-05"),
      gender: "Male",
      classId: class5A.id,
      parentId: parent2.id,
      parentName: parent2.name,
      parentPhone: parent2.phone!,
      parentEmail: parent2.email,
    },
    {
      rollNumber: "1045",
      admissionNo: "GVS-2026-045",
      name: "Ananya Patel",
      dob: new Date("2012-06-18"),
      gender: "Female",
      classId: class8A.id,
      parentId: parent2.id,
      parentName: parent2.name,
      parentPhone: parent2.phone!,
      parentEmail: parent2.email,
    },
    {
      rollNumber: "1046",
      admissionNo: "GVS-2026-046",
      name: "Rohan Nair",
      dob: new Date("2015-02-28"),
      gender: "Male",
      classId: class5A.id,
      parentId: parent3.id,
      parentName: parent3.name,
      parentPhone: parent3.phone!,
      parentEmail: parent3.email,
    },
    {
      rollNumber: "1047",
      admissionNo: "GVS-2026-047",
      name: "Kavya Nair",
      dob: new Date("2010-09-10"),
      gender: "Female",
      classId: class10A.id,
      parentId: parent3.id,
      parentName: parent3.name,
      parentPhone: parent3.phone!,
      parentEmail: parent3.email,
    },
    {
      rollNumber: "1048",
      admissionNo: "GVS-2026-048",
      name: "Vivaan Joshi",
      dob: new Date("2019-01-12"),
      gender: "Male",
      classId: class1A.id,
      parentId: parent2.id,
      parentName: parent2.name,
      parentPhone: parent2.phone!,
      parentEmail: parent2.email,
    },
    {
      rollNumber: "1049",
      admissionNo: "GVS-2026-049",
      name: "Saanvi Verma",
      dob: new Date("2015-04-30"),
      gender: "Female",
      classId: class5A.id,
      parentId: parent3.id,
      parentName: parent3.name,
      parentPhone: parent3.phone!,
      parentEmail: parent3.email,
    },
  ];

  const students = [];
  for (const s of studentsData) {
    students.push(await prisma.student.create({ data: s }));
  }

  const aarav = students[0];
  const diya = students[1];
  const ishaan = students[2];
  const ananya = students[3];
  const rohan = students[4];
  const kavya = students[5];

  // 4. Fee Records
  await prisma.feeRecord.createMany({
    data: [
      {
        studentId: aarav.id,
        title: "Tuition Fee - March 2026",
        month: "March 2026",
        amount: 2500,
        dueDate: new Date("2026-03-10"),
        status: FeeStatus.PAID,
        paidAt: new Date("2026-03-08T11:30:00Z"),
        paymentMethod: "RAZORPAY_UPI",
        razorpayOrderId: "order_seed_001",
        razorpayPaymentId: "pay_seed_001",
        receiptNo: "RCP-2026-0001",
      },
      {
        studentId: aarav.id,
        title: "Tuition Fee - April 2026",
        month: "April 2026",
        amount: 2500,
        dueDate: new Date("2026-04-10"),
        status: FeeStatus.PENDING,
      },
      {
        studentId: diya.id,
        title: "Tuition Fee - April 2026",
        month: "April 2026",
        amount: 2200,
        dueDate: new Date("2026-04-05"),
        status: FeeStatus.OVERDUE,
      },
      {
        studentId: ishaan.id,
        title: "Tuition Fee - April 2026",
        month: "April 2026",
        amount: 2500,
        dueDate: new Date("2026-04-10"),
        status: FeeStatus.PENDING,
      },
      {
        studentId: ananya.id,
        title: "Tuition Fee - March 2026",
        month: "March 2026",
        amount: 2800,
        dueDate: new Date("2026-03-10"),
        status: FeeStatus.PAID,
        paidAt: new Date("2026-03-09T14:20:00Z"),
        paymentMethod: "RAZORPAY_CARD",
        razorpayOrderId: "order_seed_002",
        razorpayPaymentId: "pay_seed_002",
        receiptNo: "RCP-2026-0002",
      },
      {
        studentId: rohan.id,
        title: "Tuition Fee - April 2026",
        month: "April 2026",
        amount: 2500,
        dueDate: new Date("2026-04-01"),
        status: FeeStatus.OVERDUE,
      },
      {
        studentId: kavya.id,
        title: "Tuition Fee - April 2026",
        month: "April 2026",
        amount: 3200,
        dueDate: new Date("2026-04-10"),
        status: FeeStatus.PENDING,
      },
    ],
  });

  // 5. Attendance (last 4 days + today)
  const today = new Date();
  const class5Students = students.filter((s) => s.classId === class5A.id);
  for (let d = 4; d >= 0; d--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    const dateStr = formatDateISO(dt);

    for (let idx = 0; idx < class5Students.length; idx++) {
      const stu = class5Students[idx];
      // Make Rohan absent today and Ishaan absent 2 days ago for realistic data
      const isAbsent = (d === 0 && stu.rollNumber === "1046") || (d === 2 && stu.rollNumber === "1044");
      await prisma.attendance.create({
        data: {
          studentId: stu.id,
          classId: class5A.id,
          date: dateStr,
          status: isAbsent ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT,
          markedById: teacher1.id,
        },
      });
    }
  }

  // 6. Exam Results
  const subjects = ["English", "Mathematics", "Science", "Hindi", "Social Studies"];
  const marksMap: Record<string, number[]> = {
    "1042": [91, 95, 89, 86, 92], // Aarav - topper
    "1043": [84, 88, 82, 90, 85], // Diya
    "1044": [76, 81, 74, 79, 72], // Ishaan
    "1045": [88, 92, 90, 85, 87], // Ananya
    "1046": [62, 58, 64, 70, 61], // Rohan
    "1047": [93, 96, 94, 89, 91], // Kavya
  };

  for (const stu of students) {
    const scores = (stu.rollNumber ? marksMap[stu.rollNumber] : undefined) || [75, 78, 72, 80, 74];
    for (let i = 0; i < subjects.length; i++) {
      await prisma.examResult.create({
        data: {
          studentId: stu.id,
          examTerm: "Annual Result 2026",
          subject: subjects[i],
          marksObtained: scores[i],
          maxMarks: 100,
          grade: calculateGrade(scores[i], 100),
          remarks: scores[i] >= 85 ? "Excellent" : "Good",
        },
      });
    }
    // Also add Mid-Term 2025 for Aarav
    if (stu.rollNumber === "1042") {
      const midScores = [86, 90, 84, 82, 88];
      for (let i = 0; i < subjects.length; i++) {
        await prisma.examResult.create({
          data: {
            studentId: stu.id,
            examTerm: "Mid-Term 2025",
            subject: subjects[i],
            marksObtained: midScores[i],
            maxMarks: 100,
            grade: calculateGrade(midScores[i], 100),
            remarks: "Consistent",
          },
        });
      }
    }
  }

  // 7. Admission Applications
  await prisma.admissionApplication.createMany({
    data: [
      {
        applicationNo: "GVS-0145",
        studentName: "Kabir Malhotra",
        classApplying: "Class 4",
        dob: new Date("2016-05-19"),
        parentName: "Sanjay Malhotra",
        parentPhone: "+919822334455",
        parentEmail: "sanjay.malhotra@example.com",
        address: "42 Park Avenue, Sector 14",
        status: AdmissionStatus.APPROVED,
        reviewedAt: new Date("2026-04-01T10:00:00Z"),
      },
      {
        applicationNo: "GVS-0146",
        studentName: "Myra Deshmukh",
        classApplying: "Class 5",
        dob: new Date("2015-07-11"),
        parentName: "Neha Deshmukh",
        parentPhone: "+919833445566",
        parentEmail: "neha.deshmukh@example.com",
        address: "18 Green Enclave, Phase 2",
        status: AdmissionStatus.PENDING,
      },
      {
        applicationNo: "GVS-0147",
        studentName: "Reyansh Kapoor",
        classApplying: "Class 1",
        dob: new Date("2019-10-03"),
        parentName: "Amit Kapoor",
        parentPhone: "+919844556677",
        parentEmail: "amit.kapoor@example.com",
        address: "77 Maple Street, Civil Lines",
        status: AdmissionStatus.PENDING,
      },
    ],
  });

  // 8. Notices
  await prisma.notice.createMany({
    data: [
      {
        title: "Summer Vacation & Reopening Schedule 2026",
        body: "Dear Parents, Green Valley School will remain closed for Summer Vacation from May 15 to June 25, 2026. Classes will resume on June 26, 2026 at 8:00 AM.",
        audience: "ALL",
        channel: NoticeChannel.BOTH,
        createdById: admin.id,
      },
      {
        title: "Parent-Teacher Meeting (PTM) — Annual Results",
        body: "The Parent-Teacher Meeting for Class 1 to Class 10 is scheduled for Saturday, April 25, 2026 from 9:00 AM to 1:00 PM. Report cards are also available online.",
        audience: "CLASS_1_10",
        channel: NoticeChannel.BOTH,
        createdById: admin.id,
      },
      {
        title: "Science Exhibition — Class 5-A Project Submission",
        body: "Students of Class 5-A are requested to bring their working science models by Friday morning for the Inter-House Science Exhibition.",
        audience: "Class 5-A",
        channel: NoticeChannel.IN_APP,
        createdById: admin.id,
      },
    ],
  });

  // 9. Notification Logs
  await prisma.notificationLog.createMany({
    data: [
      {
        recipientName: "Amit Kapoor",
        recipientPhone: "+919844556677",
        channel: "WHATSAPP",
        provider: "SIMULATED",
        type: NotificationType.ADMISSION,
        message: "Welcome to Green Valley School! Admission application for Reyansh Kapoor (Class 1) is received. Application No: GVS-0147.",
        status: "SIMULATED",
      },
      {
        recipientName: "Rajesh Kumar",
        recipientPhone: "+919876543210",
        channel: "WHATSAPP",
        provider: "SIMULATED",
        type: NotificationType.FEE_RECEIPT,
        message: "Payment of ₹2,500 received for Aarav Kumar (Tuition Fee - March 2026). Receipt No: RCP-2026-0001. Thank you!",
        status: "SIMULATED",
      },
      {
        recipientName: "Suresh Nair",
        recipientPhone: "+919876543212",
        channel: "WHATSAPP",
        provider: "SIMULATED",
        type: NotificationType.ABSENTEE_ALERT,
        message: "Green Valley School Alert: Your ward Rohan Nair (Class 5-A) was marked ABSENT today. Please contact the class teacher if unplanned.",
        status: "SIMULATED",
      },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
