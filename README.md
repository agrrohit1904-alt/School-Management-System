# Green Valley School — Automated School Management & Parent Portal

A complete, production-ready full-stack web application for modern school operations, built with **Next.js (App Router)**, **React**, **Tailwind CSS**, **PostgreSQL + Prisma ORM**, **PDFKit**, **Brevo/Gmail OTP**, and **WhatsApp Deep Links / Twilio**.

---

## Key Features (Up to Date)

### 1. Strict Role-Based Access Control (RBAC) & Persistent Sessions
- **3 Strictly Separated Portals:**
  - **School Admin (`/admin`):** Full control over analytics, student directory, admissions, fee ledger, broadcast notices, notification logs, and user access control.
  - **Teacher (`/teacher`):** Daily class attendance marking, 1-click absentee WhatsApp alerts, and exam marks entry.
  - **Parent / Student (`/portal` & `/results`):** Interactive dashboard with ward filter, student profile & photograph upload, fee status & PDF receipts, attendance timeline, school circulars, and ward-only exam report cards.
- **Persistent Authentication:** Long-lived HTTP-only JWT cookies (`365d`) with `bcryptjs` password hashing — users remain signed in until they explicitly click **Sign Out**.
- **Admin Access Control & 2-Step Removal:** Admins can **Revoke / Restore** any user's access immediately (invalidating active sessions) or permanently **Remove** a user using a **2-step confirmation modal** (warning + typing `DELETE`).

### 2. Email OTP Verification & Password Reset (`/register` & `/reset-password`)
- **6-Digit OTP Verification:** Mandatory 6-digit OTP verification for new account registration (`/register`), email verification, and password resets (`/reset-password`).
- **5-Minute Expiry & Single-Use Invalidation:** OTPs are bcrypt-hashed, expire after 5 minutes, and are invalidated immediately upon verification.
- **Render Free Tier Compatible:** Supports **Brevo** and **Resend** HTTPS Email APIs (port 443) as well as **Gmail SMTP** (port 587 STARTTLS).

### 3. Online Admissions & Manual Student Enrollment
- **Public Admission Form (`/admission`):** Collects Student Name, Class (`PG`, `LKG`, `UKG`, `Class 1`–`Class 10`), Date of Birth, Parent Name, WhatsApp (`+91`), Email, **Create Parent Portal Password**, and mandatory **Residential Address**.
- **Sequential Tracking & Instant WhatsApp:** Generates a sequential Application Number (e.g., `GVS-0148`) and creates a WhatsApp deep link confirmation.
- **Admin Review & Search (`/admin/admissions`):** Search applications by student, parent, app no, class, phone, or email, filter by status, and Approve (creates the Student, Parent account with their chosen password, and initial tuition fee) or Reject.
- **Manual Existing Student Entry (`/admin/students`):** Admins can directly add already-studying students with optional roll numbers and initial fee generation.

### 4. Student Profiles, Photographs & Per-Class Alphabetical Roll Numbers
- **Student Profiles (`/portal/profile` & `/admin/students`):** Parents and Admins can view full student & guardian details and upload/update student photographs (auto-resized client-side to 400px JPEG).
- **Per-Class Alphabetical Roll Numbers:** Roll numbers are **not** sent at admission approval. Once admissions close, Admins click **Close Admissions & Assign Alphabetical Roll Nos** in `/admin/students` to assign sequential roll numbers (`1, 2, 3, ...`) sorted alphabetically (A–Z) within each respective class (`PG` through `Class 10`).

### 5. Fee Ledger, Pending/Received Management & PDF Receipts
- **Admin Fee Management (`/admin/fees`):** Track `PENDING`, `OVERDUE`, and `RECEIVED` (`PAID`) fees, add new fee records, toggle fees between **Mark Received** and **Mark Pending** in one click, and send WhatsApp fee reminders (`"We kindly request you to pay it on time"`).
- **Parent Fee Status & Receipts (`/portal/fees`):** Filter `All / Pending / Received` fees and download official PDF receipts (`FeeReceipt_<ReceiptNo>.pdf`) generated via PDFKit.

### 6. Daily Attendance & Absentee Alerts (`/teacher/attendance`)
- Select Class (`PG`, `LKG`, `UKG`, `Class 1`–`Class 10`) and Date with one-tap `P` (Present) / `A` (Absent) toggles.
- Includes `/api/cron/absentee-alerts` and a **Notify Absentee Parents** button, plus per-student 1-click **WhatsApp (`wa.me`)** alert buttons.

### 7. Ward-Only Exam Results & PDF Report Cards (`/results` & `/teacher/marks`)
- Teachers enter/update subject marks in `/teacher/marks` with automatic grade calculation.
- Results are **strictly private to the logged-in Parent** for their own enrolled ward(s) (no public roll-number lookup), with one-click downloadable PDF Report Cards (`ReportCard_<RollNo>.pdf`).

### 8. 1-Click Broadcast Notices & WhatsApp Deep Links (`/admin/notices` & `/admin/notifications`)
- Broadcast notices to `All Parents`, `Pre-Primary (PG–UKG)`, `Primary (Class 1–5)`, `Secondary (Class 6–10)`, `Class 1–10`, or any individual class via In-App Portal, WhatsApp, or Both.
- Every WhatsApp message generates a 1-click **`https://wa.me/...` deep link** (and supports **Twilio** or **Meta WhatsApp Cloud API** when configured).

---

## Tech Stack
- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Lucide Icons
- **Backend:** Next.js API Routes, Zod validation, `jose` JWT + `bcryptjs`
- **Database:** PostgreSQL (Supabase) with Prisma ORM (`v6`)
- **PDF & Email:** `pdfkit`, `nodemailer`, Brevo / Resend HTTPS APIs
- **Messaging:** WhatsApp Deep Links (`wa.me`), Twilio, Meta WhatsApp Cloud API

---

## Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure `.env`:**
   Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `NEXTAUTH_SECRET`, `CRON_SECRET`, and `BREVO_API_KEY` (or Gmail `SMTP_USER` + `SMTP_PASS`).

3. **Sync database & start server:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Production Deployment (Render / Vercel)

### Render Web Service
- **Build Command:**
  ```bash
  npm install && npx prisma generate && npx prisma db push && npm run build
  ```
- **Start Command:**
  ```bash
  npm start
  ```
- **Important for Render + Supabase:** Use Supabase's **Session Pooler** URI (IPv4 compatible) for `DATABASE_URL`, and set `BREVO_API_KEY` for OTP emails over HTTPS port 443.

---

## Video Walkthrough Script / Demo Flow
1. **Public Landing (`/`) & Online Admission (`/admission`):** Show `PG`–`Class 10` options, mandatory address & portal password, submit form → receive `GVS-XXXX` + WhatsApp deep link.
2. **Email OTP Registration (`/register`) & Reset Password (`/reset-password`):** Show 6-digit OTP sent via Brevo/Gmail and 5-minute verification.
3. **Admin Portal (`/admin`):**
   - Search & approve admission in `/admin/admissions`.
   - Add an existing student & upload a student photograph in `/admin/students`, then click **Close Admissions & Assign Alphabetical Roll Nos** (`1, 2, 3...` per class).
   - Mark a fee **Received / Pending** and trigger fee reminders in `/admin/fees`.
   - Broadcast a notice in `/admin/notices` and open `wa.me` deep links in `/admin/notifications`.
   - Search users, **Revoke / Restore** access, and demonstrate the **2-step delete confirmation** on `/admin`.
4. **Teacher Portal (`/teacher`):** Mark attendance (`P`/`A`) and trigger absentee alerts; enter exam marks in `/teacher/marks`.
5. **Parent Portal (`/portal`):** Show ward filter, **Student Profile & Photograph** (`/portal/profile`), **Fee Status & PDF Receipt** (`/portal/fees`), **Attendance Timeline** (`/portal/attendance`), **Notices**, and **Ward-Only Report Card PDF** (`/results`).
