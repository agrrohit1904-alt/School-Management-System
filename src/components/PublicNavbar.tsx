"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Images, LogIn, Menu, MessageSquare, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { openEnquiryModal } from "./EnquiryModal";

const navLinks = [
  { href: "/", label: "Home", icon: <Home className="h-4 w-4 text-red-700" /> },
  {
    href: "/gallery",
    label: "Gallery",
    icon: <Images className="h-4 w-4 text-purple-600" />,
  },
  {
    href: "/admission",
    label: "Admissions 2026–27",
    icon: <UserPlus className="h-4 w-4 text-blue-600" />,
  },
  {
    href: "/login",
    label: "Portal Login",
    icon: <LogIn className="h-4 w-4 text-emerald-600" />,
  },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-white/95 backdrop-blur shadow-2xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt="Jupiter Public School Logo"
            className="h-11 w-11 rounded-xl object-contain border border-amber-300 bg-white p-0.5 shadow-xs group-hover:scale-105 transition-transform"
          />
          <div>
            <span className="block text-base font-extrabold tracking-tight text-red-900">
              Jupiter Public School
            </span>
            <span className="block text-[11px] font-semibold text-amber-700">
              Read • Lead • Succeed • Hindaun City
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-red-50 text-red-800 border border-red-200/70"
                    : "text-slate-700 hover:bg-amber-50 hover:text-red-800"
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={openEnquiryModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2 text-sm font-bold text-white shadow-xs hover:from-orange-600 hover:to-amber-600 transition-all"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Enquiry</span>
          </button>
          <Link
            href="/admission"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-all"
          >
            <UserPlus className="h-4 w-4" />
            <span>Apply Now</span>
          </Link>
        </nav>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden rounded-lg p-2 text-slate-700 hover:bg-amber-50"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-amber-200 bg-white px-4 py-3 space-y-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
                pathname === link.href
                  ? "bg-red-50 text-red-800"
                  : "text-slate-700 hover:bg-amber-50"
              }`}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openEnquiryModal();
            }}
            className="flex w-full items-center gap-2 rounded-xl bg-orange-50 px-3 py-2 text-sm font-bold text-orange-700"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Enquiry Form</span>
          </button>
        </div>
      )}
    </header>
  );
}
