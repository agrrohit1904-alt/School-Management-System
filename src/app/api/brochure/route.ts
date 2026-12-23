import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

export async function GET() {
  const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header
    doc.rect(0, 0, doc.page.width, 130).fill("#991b1b");
    const logoPath = path.join(process.cwd(), "public", "logo.jpg");
    if (fs.existsSync(logoPath)) {
      try {
        doc.image(logoPath, 50, 28, { width: 72, height: 72 });
      } catch {
        // ignore
      }
    }

    doc
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(24)
      .text("JUPITER PUBLIC SCHOOL", 135, 34);
    doc
      .fillColor("#fde68a")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("READ • LEAD • SUCCEED", 135, 65);
    doc
      .fillColor("#fee2e2")
      .font("Helvetica")
      .fontSize(10)
      .text("Est. 2008 | UDISE: 08090218902 | Session 2026–27 Brochure", 135, 86);

    let y = 160;
    doc
      .fillColor("#991b1b")
      .font("Helvetica-Bold")
      .fontSize(15)
      .text("About Our Institution", 50, y);
    y += 22;
    doc
      .fillColor("#334155")
      .font("Helvetica")
      .fontSize(11)
      .text(
        "Jupiter Public School, established in 2008 in Hindaun City, Rajasthan, is a co-educational English-medium institution offering quality education from Pre-Primary (PG, LKG, UKG) through Class 10.",
        50,
        y,
        { width: 495, lineGap: 4 }
      );

    y += 65;
    doc
      .fillColor("#991b1b")
      .font("Helvetica-Bold")
      .fontSize(15)
      .text("Academic Programs", 50, y);
    y += 22;

    const programs = [
      ["Pre-Primary (PG, LKG, UKG)", "Activity-based foundational learning, phonics, and creative play."],
      ["Primary (Classes 1 to 5)", "Strong fundamentals in English, Mathematics, Science, Hindi & Social Studies."],
      ["Secondary (Classes 6 to 10)", "State Board / CBSE aligned curriculum with exam readiness and digital tracking."],
    ];

    for (const [title, desc] of programs) {
      doc.roundedRect(50, y, 495, 48, 6).fill("#fffbeb").stroke("#fde68a");
      doc.fillColor("#7f1d1d").font("Helvetica-Bold").fontSize(11).text(title, 64, y + 10);
      doc.fillColor("#475569").font("Helvetica").fontSize(10).text(desc, 64, y + 27);
      y += 58;
    }

    y += 14;
    doc
      .fillColor("#991b1b")
      .font("Helvetica-Bold")
      .fontSize(15)
      .text("Campus & Contact Details", 50, y);
    y += 22;

    const details = [
      "Address: Krishna Nagar / Adarsh Colony, Mohan Nagar, Exchange Chauraha, Hindaun City, Rajasthan 322230 (near BSNL Office / Jain Mandir Road)",
      "Phone: +91 90241 55265  |  Alternate: +91 99831 26511",
      "Email: jupiterkataraclasses@gmail.com",
      "Hours: Monday – Saturday, 7:00 AM – 5:00 PM (confirm before visiting)",
      "UDISE Code: 08090218902  |  Established: 2008",
    ];
    for (const line of details) {
      doc.fillColor("#1e293b").font("Helvetica").fontSize(10).text(`•  ${line}`, 55, y, { width: 490 });
      y += 22;
    }

    doc.end();
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Jupiter_Public_School_Brochure_2026_27.pdf"',
    },
  });
}
