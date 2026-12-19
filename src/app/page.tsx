import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CreditCard,
  FileText,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

const quickLinks = [
  {
    title: "Online Admission",
    desc: "Apply for Session 2026–27 and receive instant WhatsApp application tracking.",
    href: "/admission",
    icon: <UserPlus className="h-6 w-6 text-blue-600" />,
    cta: "Apply Online",
  },
  {
    title: "Fee Status & Receipts",
    desc: "Check pending or received school fees and download official PDF receipts.",
    href: "/portal/fees",
    icon: <CreditCard className="h-6 w-6 text-blue-600" />,
    cta: "View Fees",
  },
  {
    title: "Daily Attendance",
    desc: "Real-time class attendance tracking with automated 10:00 AM absentee alerts.",
    href: "/teacher/attendance",
    icon: <CalendarCheck className="h-6 w-6 text-blue-600" />,
    cta: "Attendance Portal",
  },
];

const features = [
  {
    title: "WhatsApp Automation",
    desc: "Automated admission confirmations, 10:00 AM absentee alerts, fee reminders, and broadcast notices.",
    icon: <MessageSquare className="h-5 w-5 text-blue-600" />,
  },
  {
    title: "Fee Ledger & Auto-Receipts",
    desc: "Track Pending and Received fees in Admin with instant downloadable PDF fee receipts.",
    icon: <FileText className="h-5 w-5 text-blue-600" />,
  },
  {
    title: "Role-Based Portals",
    desc: "Dedicated, secure workspaces for School Admins, Teachers, and Parents.",
    icon: <ShieldCheck className="h-5 w-5 text-blue-600" />,
  },
  {
    title: "1-Click Notice Broadcasts",
    desc: "Reach all parents or specific classes simultaneously via In-App Portal and WhatsApp.",
    icon: <Bell className="h-5 w-5 text-blue-600" />,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              ADMISSIONS OPEN — SESSION 2026–27
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-tight">
              Smart School Management &amp; Parent Portal
            </h1>
            <p className="mt-5 text-lg text-blue-100 leading-relaxed max-w-2xl">
              Green Valley School connects administrators, teachers, and parents on one
              automated platform — from online admissions and UPI fee receipts to 10:00 AM
              WhatsApp absentee alerts and instant PDF report cards.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/admission"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-lg hover:bg-blue-50 transition-colors"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-blue-800/40 px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-800/60 transition-colors"
              >
                <span>Portal Login</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="mx-auto max-w-7xl px-4 -mt-10 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {quickLinks.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 group-hover:bg-blue-100 transition-colors">
                {item.icon}
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                {item.cta} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Platform Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Built for Modern School Operations
          </h2>
          <p className="mt-2 text-slate-600">
            Every repetitive school workflow automated end-to-end with full auditability.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                {f.icon}
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-700">
            <GraduationCap className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-semibold">Green Valley School</span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 Green Valley School. Automated School Management &amp; Parent Portal.
          </p>
        </div>
      </footer>
    </div>
  );
}
