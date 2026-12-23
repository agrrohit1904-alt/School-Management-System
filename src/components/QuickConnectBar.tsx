"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, MessageSquare, Phone, UserPlus } from "lucide-react";
import { openEnquiryModal } from "./EnquiryModal";

const WHATSAPP_URL =
  "https://wa.me/919024155265?text=" +
  encodeURIComponent(
    "Hello Jupiter Public School, I would like to enquire about Admissions for Session 2026–27."
  );

export function QuickConnectBar() {
  return (
    <>
      {/* Desktop Floating Right-Side Toolbar */}
      <div className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-3">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp Us"
          className="group relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-lg shadow-emerald-600/30 hover:scale-110 transition-all"
        >
          <span className="absolute inset-0 rounded-2xl bg-[#25D366] animate-ping opacity-25" />
          <MessageCircle className="h-5 w-5 relative z-10" />
          <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-md group-hover:opacity-100 transition-opacity">
            WhatsApp Us
          </span>
        </a>

        <a
          href="tel:+919024155265"
          aria-label="Call School"
          className="group relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-700/25 hover:scale-110 transition-all"
        >
          <Phone className="h-5 w-5" />
          <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-md group-hover:opacity-100 transition-opacity">
            Call: +91 90241 55265
          </span>
        </a>

        <Link
          href="/admission"
          aria-label="Apply for Admission"
          className="group relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-700/25 hover:scale-110 transition-all"
        >
          <UserPlus className="h-5 w-5" />
          <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-md group-hover:opacity-100 transition-opacity">
            Apply for Admission
          </span>
        </Link>

        <button
          type="button"
          onClick={openEnquiryModal}
          aria-label="Enquiry Form"
          className="group relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-600/25 hover:scale-110 transition-all"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-md group-hover:opacity-100 transition-opacity">
            Enquiry Form
          </span>
        </button>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-amber-200 bg-white/95 backdrop-blur px-2 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-4 gap-1.5">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-[#25D366]/10 py-1.5 text-[11px] font-bold text-emerald-700"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" />
            <span>WhatsApp</span>
          </a>

          <a
            href="tel:+919024155265"
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-emerald-50 py-1.5 text-[11px] font-bold text-emerald-800"
          >
            <Phone className="h-4 w-4 text-emerald-600" />
            <span>Call</span>
          </a>

          <Link
            href="/admission"
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-blue-50 py-1.5 text-[11px] font-bold text-blue-700"
          >
            <UserPlus className="h-4 w-4 text-blue-600" />
            <span>Admission</span>
          </Link>

          <button
            type="button"
            onClick={openEnquiryModal}
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-orange-50 py-1.5 text-[11px] font-bold text-orange-700"
          >
            <MessageSquare className="h-4 w-4 text-orange-500" />
            <span>Enquiry</span>
          </button>
        </div>
      </div>
    </>
  );
}
