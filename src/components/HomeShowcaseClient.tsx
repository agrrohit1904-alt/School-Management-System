"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AchievementsSlider,
  ActivitiesEventsSection,
  ContinuousPhotoGallery,
  HeroMultimediaSlider,
  LatestUpdatesStrip,
  LiveCampusHighlights,
  MediaModals,
  PublicMediaItem,
  useGalleryData,
  VideoHighlightsSection,
} from "./MediaShowcase";
import { HeroQuickActions } from "./HeroQuickActions";
import { openEnquiryModal } from "./EnquiryModal";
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

const facilities = [
  {
    title: "Pre-Primary (PG, LKG, UKG)",
    desc: "Activity-based foundational learning, phonics, storytelling, and joyful early childhood care.",
    icon: <Sparkles className="h-5 w-5 text-white" />,
    iconBg: "from-pink-500 to-rose-500",
  },
  {
    title: "Primary & Secondary (1–10)",
    desc: "State Board / CBSE aligned academic rigor in English medium with regular assessments.",
    icon: <Award className="h-5 w-5 text-white" />,
    iconBg: "from-blue-600 to-indigo-600",
  },
  {
    title: "Parent Portal Updates",
    desc: "Admission updates, attendance records, fee status, and school broadcast notices.",
    icon: <MessageSquare className="h-5 w-5 text-white" />,
    iconBg: "from-emerald-500 to-green-600",
  },
  {
    title: "PDF Receipts & Report Cards",
    desc: "Instant downloadable fee receipts and ward-only academic report cards.",
    icon: <FileText className="h-5 w-5 text-white" />,
    iconBg: "from-purple-600 to-violet-600",
  },
  {
    title: "Role-Based Portals",
    desc: "Dedicated secure portals for School Admins, Teachers, and Parents.",
    icon: <ShieldCheck className="h-5 w-5 text-white" />,
    iconBg: "from-sky-600 to-cyan-500",
  },
  {
    title: "1-Click Circulars",
    desc: "School & class-specific notices delivered right to the Parent Portal and WhatsApp.",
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

export function HomeShowcaseClient() {
  const { items, latestUpdates, autoplaySpeedMs } = useGalleryData();
  const [lightboxPhoto, setLightboxPhoto] = useState<PublicMediaItem | null>(null);
  const [videoItem, setVideoItem] = useState<PublicMediaItem | null>(null);

  const photos = items.filter((i) => i.type === "PHOTO");
  const videos = items.filter((i) => i.type === "VIDEO" || i.type === "YOUTUBE");
  const achievements = items.filter((i) => i.category === "Achievements & Proud Moments");

  return (
    <>
      {/* 02. Full-Width Hero Image & Video Slider */}
      <HeroMultimediaSlider items={items} autoplaySpeedMs={autoplaySpeedMs} />

      {/* 03. Quick Action Buttons Bar */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-red-900">
          <Sparkles className="h-3.5 w-3.5 text-red-700" />
          Quick Actions — Connect in 1 Click
        </div>
        <HeroQuickActions />
      </section>

      {/* 04. Latest Updates Scrolling Strip */}
      <LatestUpdatesStrip updates={latestUpdates} />

      {/* 05. Glimpses of Campus Life (2-Row Continuous Photo Gallery) */}
      <ContinuousPhotoGallery photos={photos} onSelectPhoto={setLightboxPhoto} />

      {/* 06. Our Achievements & Proud Moments (Golden Auto-Slider) */}
      <AchievementsSlider achievements={achievements} onSelectPhoto={setLightboxPhoto} />

      {/* 07. About Us & Campus Directory */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center rounded-2xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/campus.jpg"
              alt="Jupiter Public School Campus"
              className="w-full h-64 sm:h-72 object-cover rounded-2xl border border-amber-200 shadow-sm"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.jpg"
                alt="Jupiter Emblem"
                className="h-12 w-12 rounded-xl object-contain border border-amber-300 p-0.5"
              />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-800">
                  About Us • Est. 2008
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Jupiter Public School, Hindaun City
                </h2>
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Established in 2008 (UDISE: <strong>08090218902</strong>), Jupiter Public
              School is a co-educational English-medium institution located at Krishna Nagar
              / Adarsh Colony, Exchange Chauraha, Hindaun City, Rajasthan. Guided by our
              motto <strong>&ldquo;Read • Lead • Succeed&rdquo;</strong>, we nurture
              students from Pre-Primary (PG, LKG, UKG) through Class 10.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
              {quickLinks.map((q) => (
                <Link
                  key={q.title}
                  href={q.href}
                  className="group rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 hover:bg-amber-50 transition-colors"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${q.iconBg}`}
                  >
                    {q.icon}
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-slate-900">{q.title}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-red-800">
                    {q.cta} <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-800">
                <Building2 className="h-4 w-4 text-amber-600" />
                Campus Directory
              </span>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Key School Information
              </h3>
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
                className="flex items-start gap-3.5 rounded-xl border border-amber-200/70 bg-amber-50/40 p-4"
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

      {/* 08. Activities & Events Showcase */}
      <ActivitiesEventsSection items={items} onSelectPhoto={setLightboxPhoto} />

      {/* 09. Video Highlights & Reels Section */}
      <VideoHighlightsSection videos={videos} onSelectVideo={setVideoItem} />

      {/* 10. Facilities & Digital Campus */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Academics, Facilities &amp; Smart Parent Portal
          </h2>
          <p className="mt-2 text-slate-600">
            Designed for holistic student development and seamless parent communication.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-amber-200/80 bg-white p-6 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.iconBg} shadow-xs group-hover:scale-105 transition-transform`}
              >
                {f.icon}
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Live Campus Highlights */}
      <LiveCampusHighlights items={items} />

      {/* 12. Admission Enquiry CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 w-full">
        <div className="rounded-3xl bg-gradient-to-r from-red-900 via-red-800 to-amber-700 p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-xs font-bold text-amber-200">
              Admissions Open 2026–27
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold">
              Have a Question or Ready to Enroll?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-amber-50/90">
              Submit an admission enquiry or apply online for PG, LKG, UKG, and Classes 1–10.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={openEnquiryModal}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:from-orange-400 hover:to-amber-400"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Open Enquiry Form</span>
            </button>
            <Link
              href="/admission"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-red-900 shadow-lg hover:bg-amber-50"
            >
              <UserPlus className="h-4 w-4" />
              <span>Apply for Admission</span>
            </Link>
          </div>
        </div>
      </section>

      <MediaModals
        lightboxPhoto={lightboxPhoto}
        videoItem={videoItem}
        onClosePhoto={() => setLightboxPhoto(null)}
        onCloseVideo={() => setVideoItem(null)}
      />
    </>
  );
}
