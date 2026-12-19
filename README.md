# Green Valley School — Automated School Management & Parent Portal

A full-stack Next.js (App Router), PostgreSQL + Prisma, Tailwind CSS, Razorpay, and WhatsApp-automated school management platform.

## Features
- **Role-Based Portals:** School Admin (`/admin`), Teacher (`/teacher`), and Parent / Student (`/portal`) with JWT + bcrypt authentication and 1-click Demo Logins.
- **Online Admissions (`/admission`):** Sequential Application Number (`GVS-0148`), instant WhatsApp confirmation, and 1-click Admin approval that enrolls the student and provisions Parent login credentials.
- **Automated Fee Management (`/portal/fees`, `/admin/fees`):** Razorpay UPI/QR/Card/NetBanking checkout with HMAC signature verification, webhook handler, Demo/Sandbox toggle, auto-generated PDF Fee Receipts, and scheduled/manual WhatsApp fee reminders.
- **Daily Attendance & 10:00 AM Absentee Alerts (`/teacher/attendance`):** One-tap `P`/`A` toggles, cron endpoint (`/api/cron/absentee-alerts`), and manual "Notify Absentee Parents" button.
- **Online Results & PDF Report Cards (`/results`):** Roll number lookup (e.g. `1042` for `Annual Result 2026`), subject-wise grade table, PASS/FAIL badge, and instant downloadable `ReportCard_<RollNo>.pdf`.
- **1-Click Broadcast Notices (`/admin/notices`):** Target `All Parents`, `Class 1–5`, `Class 6–10`, or specific classes via In-App Portal and/or WhatsApp.
- **Live Notification Log (`/admin/notifications`):** Preview all automated WhatsApp/SMS messages even without live API keys.

---

## Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your PostgreSQL `DATABASE_URL`:
   ```bash
   cp .env.example .env
   ```

3. **Push Prisma schema & seed sample data:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Default Demo Credentials (Seeded)
- **School Admin:** `admin@greenvalley.edu` / `Admin@123`
- **Teacher:** `teacher@greenvalley.edu` / `Teacher@123`
- **Parent:** `parent@greenvalley.edu` / `Parent@123`
- **Sample Roll Number for Results:** `1042` (`Annual Result 2026`)

---

## Production Deployment

### Option A: Vercel + Managed PostgreSQL (Neon / Supabase)
1. Push this repository to GitHub.
2. Import the project in Vercel and add all environment variables from `.env.example`.
3. `vercel.json` automatically registers the daily 10:00 AM IST (`30 4 * * 1-6` UTC) absentee alert cron and monthly fee reminder cron.
4. Run `npx prisma db push && npm run db:seed` against your production `DATABASE_URL`.

### Option B: Render (`render.yaml`)
1. Connect your GitHub repository to Render using **Blueprints**.
2. Render provisions the PostgreSQL database, Web Service, and Cron Jobs automatically from `render.yaml`.
3. Run `npm run db:seed` once from the Render Web Service Shell to populate initial classes, users, and sample data.
