import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

function getSchoolLogoPath(): string | null {
  const logoPath = path.join(process.cwd(), "public", "logo.jpg");
  return fs.existsSync(logoPath) ? logoPath : null;
}

export interface FeeReceiptPdfData {
  receiptNo: string;
  paidAt: string;
  studentName: string;
  rollNumber: string;
  admissionNo: string;
  className: string;
  parentName: string;
  parentPhone: string;
  feeTitle: string;
  month: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
}

export async function generateFeeReceiptPdf(data: FeeReceiptPdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header Banner
    doc.rect(0, 0, doc.page.width, 110).fill("#991b1b");
    const logoPath = getSchoolLogoPath();
    if (logoPath) {
      try {
        doc.image(logoPath, 50, 22, { width: 64, height: 64 });
      } catch {
        // ignore image error
      }
    }
    doc
      .fillColor("#ffffff")
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("JUPITER PUBLIC SCHOOL", 50, 32, { align: "center" });
    doc
      .fontSize(10)
      .font("Helvetica")
      .text("Est. 2008 | UDISE: 08090218902 | Krishna Nagar, Hindaun City, Rajasthan 322230", 50, 60, {
        align: "center",
      });
    doc
      .fontSize(13)
      .font("Helvetica-Bold")
      .text("OFFICIAL FEE PAYMENT RECEIPT", 50, 80, { align: "center" });

    doc.moveDown(3);
    doc.fillColor("#0f172a");

    // Receipt Metadata Box
    const topY = 135;
    doc.roundedRect(50, topY, 495, 55, 6).fill("#eff6ff").stroke("#bfdbfe");
    doc
      .fillColor("#1e3a8a")
      .fontSize(10)
      .font("Helvetica-Bold")
      .text(`Receipt No: ${data.receiptNo}`, 65, topY + 14)
      .text(`Date Paid: ${data.paidAt}`, 330, topY + 14)
      .font("Helvetica")
      .fillColor("#334155")
      .text(`Payment Mode: ${data.paymentMethod}`, 65, topY + 32)
      .text(`Transaction ID: ${data.transactionId}`, 330, topY + 32);

    // Student Details
    let y = 215;
    doc.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text("Student & Parent Details", 50, y);
    y += 20;
    doc.moveTo(50, y).lineTo(545, y).stroke("#cbd5e1");
    y += 14;

    const details = [
      ["Student Name", data.studentName, "Roll Number", data.rollNumber],
      ["Class", data.className, "Admission No", data.admissionNo],
      ["Parent / Guardian", data.parentName, "WhatsApp / Phone", data.parentPhone],
    ];

    for (const [l1, v1, l2, v2] of details) {
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569").text(l1, 50, y);
      doc.font("Helvetica").fillColor("#0f172a").text(v1, 155, y);
      doc.font("Helvetica-Bold").fillColor("#475569").text(l2, 310, y);
      doc.font("Helvetica").fillColor("#0f172a").text(v2, 415, y);
      y += 22;
    }

    // Fee Breakdown Table
    y += 16;
    doc.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text("Fee Payment Summary", 50, y);
    y += 20;

    doc.rect(50, y, 495, 28).fill("#1e40af");
    doc
      .fillColor("#ffffff")
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Description", 65, y + 9)
      .text("Billing Month", 280, y + 9)
      .text("Amount (INR)", 440, y + 9, { width: 90, align: "right" });

    y += 28;
    doc.rect(50, y, 495, 34).fill("#ffffff").stroke("#e2e8f0");
    doc
      .fillColor("#0f172a")
      .font("Helvetica")
      .fontSize(10)
      .text(data.feeTitle, 65, y + 11)
      .text(data.month, 280, y + 11)
      .font("Helvetica-Bold")
      .text(`Rs. ${data.amount.toLocaleString("en-IN")}.00`, 440, y + 11, {
        width: 90,
        align: "right",
      });

    y += 34;
    doc.rect(50, y, 495, 32).fill("#f0fdf4").stroke("#bbf7d0");
    doc
      .fillColor("#166534")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("TOTAL PAID (STATUS: PAID)", 65, y + 10)
      .text(`Rs. ${data.amount.toLocaleString("en-IN")}.00`, 440, y + 10, {
        width: 90,
        align: "right",
      });

    // Footer & Signature
    y += 75;
    doc
      .fillColor("#64748b")
      .font("Helvetica")
      .fontSize(9)
      .text(
        "This is a computer-generated receipt and does not require a physical signature.",
        50,
        y
      );
    doc
      .font("Helvetica-Bold")
      .fillColor("#0f172a")
      .text("Authorized Signatory", 410, y - 10, { align: "right" })
      .font("Helvetica")
      .fillColor("#475569")
      .text("Accounts Office, Jupiter Public School", 340, y + 5, { align: "right" });

    doc.end();
  });
}

export interface ReportCardPdfData {
  studentName: string;
  rollNumber: string;
  admissionNo: string;
  className: string;
  parentName: string;
  dob: string;
  examTerm: string;
  subjects: {
    subject: string;
    marksObtained: number;
    maxMarks: number;
    grade: string;
    remarks?: string | null;
  }[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  overallGrade: string;
  resultStatus: "PASS" | "FAIL";
}

export async function generateReportCardPdf(data: ReportCardPdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // School Header
    doc.rect(0, 0, doc.page.width, 115).fill("#991b1b");
    const logoPath = getSchoolLogoPath();
    if (logoPath) {
      try {
        doc.image(logoPath, 50, 24, { width: 64, height: 64 });
      } catch {
        // ignore image error
      }
    }
    doc
      .fillColor("#ffffff")
      .fontSize(24)
      .font("Helvetica-Bold")
      .text("JUPITER PUBLIC SCHOOL", 50, 28, { align: "center" });
    doc
      .fontSize(10)
      .font("Helvetica")
      .text("Hindaun City, Rajasthan (Est. 2008 | UDISE: 08090218902) | Session 2025-26", 50, 58, {
        align: "center",
      });
    doc
      .fontSize(14)
      .font("Helvetica-Bold")
      .fillColor("#93c5fd")
      .text(`ACADEMIC REPORT CARD — ${data.examTerm.toUpperCase()}`, 50, 80, {
        align: "center",
      });

    // Student Profile Card
    let y = 138;
    doc.roundedRect(50, y, 495, 76, 6).fill("#f8fafc").stroke("#cbd5e1");
    const info = [
      ["Student Name:", data.studentName, "Roll Number:", data.rollNumber],
      ["Class:", data.className, "Admission No:", data.admissionNo],
      ["Parent / Guardian:", data.parentName, "Date of Birth:", data.dob],
    ];
    let infoY = y + 14;
    for (const [l1, v1, l2, v2] of info) {
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569").text(l1, 65, infoY);
      doc.font("Helvetica").fillColor("#0f172a").text(v1, 165, infoY);
      doc.font("Helvetica-Bold").fillColor("#475569").text(l2, 320, infoY);
      doc.font("Helvetica").fillColor("#0f172a").text(v2, 415, infoY);
      infoY += 20;
    }

    // Marks Table
    y = 238;
    doc.rect(50, y, 495, 28).fill("#1d4ed8");
    doc
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("Subject", 65, y + 9)
      .text("Max Marks", 240, y + 9, { width: 70, align: "center" })
      .text("Marks Obtained", 320, y + 9, { width: 90, align: "center" })
      .text("Grade", 420, y + 9, { width: 50, align: "center" })
      .text("Remarks", 475, y + 9);

    y += 28;
    data.subjects.forEach((sub, idx) => {
      const bg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
      doc.rect(50, y, 495, 28).fill(bg).stroke("#e2e8f0");
      doc
        .fillColor("#0f172a")
        .font("Helvetica")
        .fontSize(10)
        .text(sub.subject, 65, y + 9)
        .text(String(sub.maxMarks), 240, y + 9, { width: 70, align: "center" })
        .font("Helvetica-Bold")
        .text(String(sub.marksObtained), 320, y + 9, { width: 90, align: "center" })
        .text(sub.grade, 420, y + 9, { width: 50, align: "center" })
        .font("Helvetica")
        .fillColor("#475569")
        .text(sub.remarks || "-", 475, y + 9);
      y += 28;
    });

    // Summary Bar
    y += 14;
    const isPass = data.resultStatus === "PASS";
    doc
      .roundedRect(50, y, 495, 58, 6)
      .fill(isPass ? "#f0fdf4" : "#fef2f2")
      .stroke(isPass ? "#86efac" : "#fecaca");

    doc
      .fillColor("#0f172a")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text(`Total Marks: ${data.totalObtained} / ${data.totalMax}`, 65, y + 12)
      .text(`Overall Percentage: ${data.percentage.toFixed(1)}%`, 65, y + 32)
      .text(`Overall Grade: ${data.overallGrade}`, 300, y + 12)
      .fillColor(isPass ? "#15803d" : "#b91c1c")
      .fontSize(13)
      .text(`RESULT: ${data.resultStatus}`, 300, y + 31);

    // Signature Block
    y += 110;
    doc.moveTo(65, y).lineTo(195, y).stroke("#94a3b8");
    doc.moveTo(395, y).lineTo(525, y).stroke("#94a3b8");

    doc
      .fillColor("#334155")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("Class Teacher", 65, y + 8, { width: 130, align: "center" })
      .text("Principal", 395, y + 8, { width: 130, align: "center" });

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#64748b")
      .text("Jupiter Public School", 395, y + 22, { width: 130, align: "center" });

    doc.end();
  });
}
