"use client";

import React from "react";
import Link from "next/link";
import {
  FileDown,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  UserPlus,
} from "lucide-react";
import { openEnquiryModal } from "./EnquiryModal";

const WHATSAPP_URL =
  "https://wa.me/919024155265?text=" +
  encodeURIComponent(
    "Hello Jupiter Public School, I would like to enquire about Admissions for Session 2026–27."
  );

const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=Jupiter+Public+School+Krishna+Nagar+Hindaun+City+Rajasthan+322230";

export function HeroQuickActions() {
  return (
    <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl">
      <Link
        href="/admission"
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-900/25 hover:from-blue-500 hover:to-indigo-500 hover:-translate-y-0.5 transition-all"
      >
        <UserPlus className="h-4 w-4 shrink-0" />
        <span>Apply for Admission</span>
      </Link>

      <button
        type="button"
        onClick={openEnquiryModal}
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-orange-900/25 hover:from-orange-400 hover:to-amber-400 hover:-translate-y-0.5 transition-all"
      >
        <MessageSquare className="h-4 w-4 shrink-0" />
        <span>Enquiry Form</span>
      </button>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-950/25 hover:bg-[#1ebe5d] hover:-translate-y-0.5 transition-all"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span>WhatsApp Us</span>
      </a>

      <a
        href="tel:+919024155265"
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-950/25 hover:from-emerald-500 hover:to-teal-500 hover:-translate-y-0.5 transition-all"
      >
        <Phone className="h-4 w-4 shrink-0" />
        <span>Call Now</span>
      </a>

      <a
        href="/api/brochure"
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-purple-950/25 hover:from-purple-500 hover:to-violet-500 hover:-translate-y-0.5 transition-all"
      >
        <FileDown className="h-4 w-4 shrink-0" />
        <span>Download Brochure</span>
      </a>

      <a
        href={DIRECTIONS_URL}
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-rose-600 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-red-950/30 hover:from-red-600 hover:to-rose-500 hover:-translate-y-0.5 transition-all"
      >
        <MapPin className="h-4 w-4 shrink-0" />
        <span>Get Directions</span>
      </a>
    </div>
  );
}
