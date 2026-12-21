"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, LogOut, Menu, Sparkles, X } from "lucide-react";
import React, { useState } from "react";
import { useToast } from "./ToastProvider";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface DashboardShellProps {
  title: string;
  roleLabel: string;
  userName?: string;
  navItems: NavItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  roleLabel,
  userName,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast("Signed out successfully", "info");
      router.push("/login");
      router.refresh();
    } catch {
      showToast("Failed to sign out", "error");
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80">
      <div>
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-5 py-4 bg-gradient-to-r from-blue-50/70 to-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">Jupiter Public</p>
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2 py-0.5 text-[10px] font-bold tracking-wide text-blue-700">
              <Sparkles className="h-2.5 w-2.5" />
              {roleLabel}
            </span>
          </div>
        </div>

        <div className="px-4 pt-4 pb-2">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
        </div>

        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-600 hover:bg-blue-50/80 hover:text-blue-700"
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-white/90" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200/80 p-4 space-y-3 bg-slate-50/50">
        <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
            Academic Session
          </p>
          <p className="text-xs font-semibold text-slate-700">2026–27 • Active</p>
        </div>

        {userName && (
          <div className="px-1">
            <p className="text-[11px] text-slate-400">Signed in as</p>
            <p className="text-sm font-semibold text-slate-800 truncate">{userName}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl tracking-tight">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/reset-password"
              className="hidden sm:inline-block rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Security / Password
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
            >
              Public Site →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
