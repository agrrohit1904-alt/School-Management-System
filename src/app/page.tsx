import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { QuickConnectBar } from "@/components/QuickConnectBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import { HomeShowcaseClient } from "@/components/HomeShowcaseClient";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf9] pb-16 md:pb-0">
      <PublicNavbar />
      <QuickConnectBar />
      <EnquiryModal />

      <main className="flex-1">
        <HomeShowcaseClient />
      </main>

      {/* 13. Enhanced Footer */}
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
            <Link href="/gallery" className="hover:text-red-800">
              Gallery
            </Link>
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
