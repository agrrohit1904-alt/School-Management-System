"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/admission", label: "Admissions 2026–27" },
  { href: "/login", label: "Portal Login" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt="Jupiter Public School Logo"
            className="h-11 w-11 rounded-xl object-contain border border-amber-300 bg-white p-0.5 shadow-xs"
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

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-red-50 text-red-800"
                    : "text-slate-700 hover:bg-amber-50 hover:text-red-800"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admission"
            className="ml-2 rounded-xl bg-gradient-to-r from-red-800 to-red-700 px-4 py-2 text-sm font-bold text-white shadow-sm hover:from-red-900 hover:to-red-800 transition-all"
          >
            Apply Now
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
        <div className="md:hidden border-t border-amber-200 bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-2 text-sm font-semibold ${
                pathname === link.href
                  ? "bg-red-50 text-red-800"
                  : "text-slate-700 hover:bg-amber-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
