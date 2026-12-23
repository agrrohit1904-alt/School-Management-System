import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { HeroQuickActions } from "@/components/HeroQuickActions";
import { QuickConnectBar } from "@/components/QuickConnectBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

const quickLinks = [
  {
    title: "Online Admission",
    desc: "Apply for Session 2026–27 (PG, LKG, UKG & Classes 1–10) with instant WhatsApp tracking.",
    href: "/admission",
    icon: <UserPlus className="h-6 w-6 text-white" />,
    iconBg: "from-blue-600 to-indigo-600",
    cta: "Apply Online",
  },
  {
    title: "Fee Status & Receipts",
    desc: "Check pending or received school fees and download official PDF receipts.",
    href: "/portal/fees",
    icon: <CreditCard className="h-6 w-6 text-white" />,
    iconBg: "from-purple-600 to-violet-600",
    cta: "View Fees",
  },
  {
    title: "Daily Attendance",
    desc: "Real-time class attendance tracking with automated absentee alerts for parents.",
    href: "/teacher/attendance",
    icon: <CalendarCheck className="h-6 w-6 text-white" />,
    iconBg: "from-emerald-600 to-teal-600",
    cta: "Attendance Portal",
  },
];

const programs = [
  {
    title: "Pre-Primary (PG, LKG, UKG)",
    desc: "Activity-based foundational learning, phonics, storytelling, and joyful early childhood care.",
    icon: <Sparkles className="h-5 w-5 text-white" />,
    iconBg: "from-pink-500 to-rose-500",
  },
  {
    title: "Primary Wing (Classes 1–5)",
    desc: "Strong fundamentals in English, Mathematics, Science, Hindi & Social Studies.",
    icon: <BookOpen className="h-5 w-5 text-white" />,
    iconBg: "from-blue-600 to-cyan-500",
  },
  {
    title: "Secondary Wing (Classes 6–10)",
    desc: "State Board / CBSE aligned academic rigor, regular assessments, and board exam preparation.",
    icon: <Award className="h-5 w-5 text-white" />,
    iconBg: "from-amber-500 to-orange-600",
  },
  {
    title: "Digital Parent Connect",
    desc: "Ward profiles, attendance timelines, PDF report cards, and instant WhatsApp circulars.",
    icon: <ShieldCheck className="h-5 w-5 text-white" />,
    iconBg: "from-emerald-600 to-teal-600",
  },
];

const features = [
  {
    title: "WhatsApp Integration",
    desc: "Automated admission confirmations, absentee alerts, fee reminders, and broadcast notices via WhatsApp.",
    icon: <MessageSquare className="h-5 w-5 text-white" />,
    iconBg: "from-emerald-500 to-green-600",
  },
  {
    title: "Fee Ledger & Auto-Receipts",
    desc: "Track Pending and Received fees in Admin with instant downloadable PDF fee receipts.",
    icon: <FileText className="h-5 w-5 text-white" />,
    iconBg: "from-purple-600 to-indigo-600",
  },
  {
    title: "Role-Based Portals",
    desc: "Dedicated, secure workspaces for School Admins, Teachers, and Parents.",
    icon: <ShieldCheck className="h-5 w-5 text-white" />,
    iconBg: "from-blue-600 to-sky-500",
  },
  {
    title: "1-Click Notice Broadcasts",
    desc: "Reach all parents or specific classes simultaneously via In-App Portal and WhatsApp.",
    icon: <Bell className="h-5 w-5 text-white" />,
    iconBg: "from-orange-500 to-amber-500",
  },
];

const schoolDetails = [
  {
    label: "Address / Area",
    value:
      "Krishna Nagar / Adarsh Colony, Mohan Nagar, Exchange Chauraha, Hindaun City, Rajasthan 322230 (near BSNL Office / Jain Mandir Road)",
    icon: <MapPin className="h-5 w-5 text-white shrink-0" />,
    iconBg: "from-red-700 to-rose-600",
  },
  {
    label: "Classes & Type",
    value: "Co-educational, Classes 1 to 10 (Pre-Primary: PG, LKG, UKG)",
    icon: <GraduationCap className="h-5 w-5 text-white shrink-0" />,
    iconBg: "from-blue-600 to-indigo-600",
  },
  {
    label: "Board & Medium",
    value: "State Board / CBSE • Primarily English Medium",
    icon: <BookOpen className="h-5 w-5 text-white shrink-0" />,
    iconBg: "from-purple-600 to-violet-600",
  },
  {
    label: "Established / UDISE",
    value: "Est. 2008 • UDISE Code: 08090218902",
    icon: <Building2 className="h-5 w-5 text-white shrink-0" />,
    iconBg: "from-amber-500 to-orange-600",
  },
  {
    label: "Phone & Email",
    value: "+91 90241 55265 • jupiterkataraclasses@gmail.com (Alt: +91 99831 26511)",
    icon: <Phone className="h-5 w-5 text-white shrink-0" />,
    iconBg: "from-emerald-600 to-teal-600",
  },
  {
    label: "School Hours",
    value: "Mon–Sat ~7:00 AM – 5:00 PM (confirm before visiting)",
    icon: <Clock className="h-5 w-5 text-white shrink-0" />,
    iconBg: "from-sky-600 to-cyan-600",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf9] pb-16 md:pb-0">
      <PublicNavbar />
      <QuickConnectBar />
      <EnquiryModal />

      {/* Hero Section — Crimson & Gold School Theme */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-950 via-red-800 to-amber-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/40 px-3.5 py-1.5 text-xs font-bold tracking-wide text-amber-200 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />
                ADMISSIONS OPEN — SESSION 2026–27 • EST. 2008
              </div>

              <div className="mt-5 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.jpg"
                  alt="Jupiter Public School Logo"
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-contain bg-white p-1 border-2 border-amber-300 shadow-lg shrink-0"
                />
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                    Jupiter Public School
                  </h1>
                  <p className="mt-1 text-sm sm:text-base font-bold tracking-wider uppercase text-amber-300">
                    Read • Lead • Succeed
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm font-semibold text-amber-100">
                Hindaun City, Rajasthan • UDISE: 08090218902 • Co-Educational (PG to Class 10)
              </p>
              <p className="mt-3 text-base sm:text-lg text-red-50 leading-relaxed max-w-2xl">
                Connecting administrators, teachers, and parents on one modern platform —
                from online admissions and PDF fee receipts to daily attendance alerts and
                ward report cards.
              </p>

              {/* 6 Colourful Quick Action CTA Buttons */}
              <HeroQuickActions />
            </div>

            <div className="lg:col-span-5 animate-fade-in-up">
              <div className="rounded-2xl border-2 border-amber-300/60 bg-white/10 p-2.5 backdrop-blur shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/campus.jpg"
                  alt="Jupiter Public School Campus, Hindaun City"
                  className="w-full h-64 sm:h-76 object-cover rounded-xl"
                />
                <div className="px-3 pt-2.5 pb-1 flex items-center justify-between text-xs text-amber-100">
                  <span className="font-bold flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-amber-300" />
                    Jupiter Campus • Hindaun City
                  </span>
                  <span>Mon–Sat • 7:00 AM–5:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Portal Links */}
      <section className="mx-auto max-w-7xl px-4 -mt-8 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {quickLinks.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-amber-200 bg-white p-6 shadow-md hover:shadow-xl hover:-translate-y-1 hover:border-red-400 transition-all"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.iconBg} shadow-sm group-hover:scale-105 transition-transform`}
              >
                {item.icon}
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-red-800 group-hover:translate-x-1 transition-transform">
                {item.cta} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Academic Programs */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-900">
            <GraduationCap className="h-3.5 w-3.5 text-red-800" />
            Academic Excellence
          </span>
          <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
            Courses &amp; Programs (PG to Class 10)
          </h2>
          <p className="mt-2 text-slate-600">
            Structured learning pathways designed to help every student Read, Lead &amp; Succeed.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((p) => (
            <div
              key={p.title}
              className="group rounded-2xl border border-amber-200/80 bg-white p-6 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${p.iconBg} shadow-sm group-hover:scale-105 transition-transform`}
              >
                {p.icon}
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">{p.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Key School Details */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 w-full">
        <div className="rounded-2xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-800">
                <Building2 className="h-4 w-4 text-amber-600" />
                Campus Directory
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Jupiter Public School — Key Information
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="tel:+919024155265"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                <span>+91 90241 55265</span>
              </a>
              <a
                href="mailto:jupiterkataraclasses@gmail.com"
                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 border border-purple-200 px-3.5 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100"
              >
                <Mail className="h-3.5 w-3.5 text-purple-600" />
                <span>Email Office</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {schoolDetails.map((detail) => (
              <div
                key={detail.label}
                className="flex items-start gap-3.5 rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 hover:bg-amber-50/80 transition-colors"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${detail.iconBg} shadow-xs shrink-0`}
                >
                  {detail.icon}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-red-900">
                    {detail.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800 leading-snug">
                    {detail.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 w-full">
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
              className="group rounded-2xl border border-amber-200/80 bg-white p-6 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${f.iconBg} shadow-xs group-hover:scale-105 transition-transform`}
              >
                {f.icon}
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="mt-auto border-t border-amber-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 md:grid-cols-3 items-center">
          <div className="flex items-center gap-3 text-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt="Jupiter Public School"
              className="h-10 w-10 rounded-xl object-contain border border-amber-300 p-0.5"
            />
            <div>
              <span className="block text-sm font-extrabold text-red-900">
                Jupiter Public School
              </span>
              <span className="block text-xs font-semibold text-amber-700">
                Read • Lead • Succeed
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
            <Link href="/admission" className="hover:text-red-800">
              Admissions
            </Link>
            <Link href="/login" className="hover:text-red-800">
              Portal Login
            </Link>
            <a href="tel:+919024155265" className="hover:text-emerald-700">
              +91 90241 55265
            </a>
            <a
              href="mailto:jupiterkataraclasses@gmail.com"
              className="hover:text-purple-700"
            >
              Email Us
            </a>
          </div>

          <p className="text-xs text-slate-500 md:text-right">
            © 2026 Jupiter Public School, Hindaun City (Est. 2008 • UDISE 08090218902).
          </p>
        </div>
      </footer>
    </div>
  );
}
