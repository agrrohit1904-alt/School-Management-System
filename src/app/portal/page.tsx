"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ParentShell } from "@/components/ParentShell";
import { useToast } from "@/components/ToastProvider";
import {
  ArrowRight,
  Award,
  Bell,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  CreditCard,
  GraduationCap,
  KeyRound,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";

interface Student {
  id: string;
  name: string;
  rollNumber: string;
  admissionNo: string;
  photoUrl: string | null;
  class: { displayName: string };
}

interface FeeItem {
  id: string;
  studentId: string;
  title: string;
  amount: number;
  status: "PENDING" | "PAID" | "OVERDUE";
}

interface AttendanceItem {
  id: string;
  studentId: string;
  date: string;
  status: "PRESENT" | "ABSENT";
}

interface NoticeItem {
  id: string;
  title: string;
  body: string;
  audience: string;
  createdAt: string;
}

export default function ParentHomePage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>("ALL");
  const [fees, setFees] = useState<FeeItem[]>([]);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [expandedNotice, setExpandedNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Inline Change Password modal
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPwd, setChangingPwd] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/students").then((r) => r.json()),
      fetch("/api/fees").then((r) => r.json()),
      fetch("/api/attendance").then((r) => r.json()),
      fetch("/api/notices").then((r) => r.json()),
    ])
      .then(([sData, fData, aData, nData]) => {
        setStudents(sData.students || []);
        setFees(fData.fees || []);
        setAttendance(aData.records || []);
        setNotices(nData.notices || []);
        if (nData.notices?.length > 0) {
          setExpandedNotice(nData.notices[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredFees =
    selectedChildId === "ALL"
      ? fees
      : fees.filter((f) => f.studentId === selectedChildId);

  const filteredAttendance =
    selectedChildId === "ALL"
      ? attendance
      : attendance.filter((a) => a.studentId === selectedChildId);

  const pendingFees = filteredFees.filter((f) => f.status !== "PAID");
  const pendingTotal = pendingFees.reduce((sum, f) => sum + f.amount, 0);
  const paidTotal = filteredFees
    .filter((f) => f.status === "PAID")
    .reduce((sum, f) => sum + f.amount, 0);

  const presentCount = filteredAttendance.filter((a) => a.status === "PRESENT").length;
  const attendancePct =
    filteredAttendance.length > 0
      ? Math.round((presentCount / filteredAttendance.length) * 100)
      : 100;

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setChangingPwd(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "CHANGE",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");
      showToast("Password updated successfully!", "success");
      setShowPwdModal(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setChangingPwd(false);
    }
  }

  return (
    <ParentShell title="Parent & Student Portal">
      {loading ? (
        <div className="space-y-4">
          <div className="h-32 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Welcome & Ward Selector Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-6 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                  Jupiter Public School • Parent Hub
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">
                  Welcome to Your Ward&apos;s Dashboard
                </h2>
                <p className="mt-1 text-sm text-blue-100">
                  Track attendance, check fee status &amp; receipts, read notices, and download report cards.
                </p>
              </div>

              <button
                onClick={() => setShowPwdModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2 text-xs font-bold text-white hover:bg-white/25 transition-colors"
              >
                <KeyRound className="h-4 w-4" />
                <span>Change Password</span>
              </button>
            </div>

            {students.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-blue-100 mr-1">
                  Filter by Ward:
                </span>
                <button
                  onClick={() => setSelectedChildId("ALL")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    selectedChildId === "ALL"
                      ? "bg-white text-blue-700 shadow-xs"
                      : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  All Wards ({students.length})
                </button>
                {students.map((stu) => (
                  <button
                    key={stu.id}
                    onClick={() => setSelectedChildId(stu.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                      selectedChildId === stu.id
                        ? "bg-white text-blue-700 shadow-xs"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>
                      {stu.name} ({stu.class.displayName})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Metric & Quick Action Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/portal/fees"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-400 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <CreditCard className="h-5 w-5" />
                </div>
                {pendingFees.length > 0 ? (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                    {pendingFees.length} Due
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    All Paid
                  </span>
                )}
              </div>
              <p className="mt-4 text-xs font-semibold uppercase text-slate-500">
                Pending Fee Dues
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                ₹{pendingTotal.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Paid so far: ₹{paidTotal.toLocaleString("en-IN")}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                Fee Status &amp; Receipts <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/portal/attendance"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CalendarCheck className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  {attendancePct >= 75 ? "On Track" : "Low"}
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase text-slate-500">
                Attendance Rate
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {attendancePct}%
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${attendancePct}%` }}
                />
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                View Attendance Log <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/results"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-400 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Award className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  PDF Ready
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase text-slate-500">
                Report Cards
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                Exam Results
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Only visible for your enrolled ward(s)
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                View &amp; Download PDF <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/portal/notices"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-amber-400 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Bell className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  {notices.length} Total
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase text-slate-500">
                School Circulars
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                Notices
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Class &amp; school-wide announcements
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-700 group-hover:translate-x-0.5 transition-transform">
                Read Announcements <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          {/* Interactive Expandable Notices & Enrolled Wards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Latest School Notices
                </h3>
                <Link
                  href="/portal/notices"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View all →
                </Link>
              </div>

              {notices.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No notices published yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {notices.slice(0, 4).map((n) => {
                    const isOpen = expandedNotice === n.id;
                    return (
                      <div
                        key={n.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedNotice(isOpen ? null : n.id)
                          }
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-100/70 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 shrink-0">
                              {n.audience}
                            </span>
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {n.title}
                            </span>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-3.5 pt-1 text-sm text-slate-600 border-t border-slate-200/60 bg-white">
                            <p>{n.body}</p>
                            <p className="mt-2 text-[11px] text-slate-400">
                              {new Date(n.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Enrolled Wards</h3>
              </div>

              {students.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No enrolled students linked to this account yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {students.map((stu) => (
                    <Link
                      key={stu.id}
                      href="/portal/profile"
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                    >
                      {stu.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={stu.photoUrl}
                          alt={stu.name}
                          className="h-11 w-11 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-extrabold shrink-0">
                          {stu.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {stu.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {stu.class.displayName} • Roll #{stu.rollNumber}
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                          Adm No: {stu.admissionNo}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPwdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-blue-700 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Change Portal Password</h3>
              <button
                onClick={() => setShowPwdModal(false)}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  New Password (min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={changingPwd}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {changingPwd && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Update Password</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </ParentShell>
  );
}
