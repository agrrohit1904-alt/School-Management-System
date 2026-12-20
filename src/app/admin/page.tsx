"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import {
  AlertTriangle,
  Ban,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Loader2,
  MessageSquare,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
}

interface OverviewData {
  stats: {
    totalStudents: number;
    pendingAdmissions: number;
    collectedAmount: number;
    pendingAmount: number;
    attendanceRate: number;
    todayMarkedCount: number;
  };
  recentLogs: {
    id: string;
    recipientName: string;
    recipientPhone: string;
    type: string;
    provider: string;
    status: string;
    message: string;
    createdAt: string;
  }[];
  users: UserRow[];
  currentUserId?: string;
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<OverviewData | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // 2-step delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function refreshOverview() {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      setData(await res.json());
    }
  }

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  async function handleToggleAccess(user: UserRow) {
    setTogglingId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to update access");

      showToast(
        user.isActive
          ? `Revoked portal access for ${user.name}`
          : `Restored portal access for ${user.name}`,
        "success"
      );
      await refreshOverview();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setTogglingId(null);
    }
  }

  function openDeleteModal(user: UserRow) {
    setDeleteTarget(user);
    setDeleteStep(1);
    setConfirmText("");
  }

  function closeDeleteModal() {
    setDeleteTarget(null);
    setDeleteStep(1);
    setConfirmText("");
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    if (confirmText.trim().toUpperCase() !== "DELETE") {
      showToast('Please type "DELETE" to confirm permanent removal', "error");
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to remove user");

      showToast(`Permanently removed ${deleteTarget.name} from the portal`, "success");
      closeDeleteModal();
      await refreshOverview();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell title="Admin Analytics & Overview">
      {loading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/admin/students"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Enrolled Students
                </p>
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data.stats.totalStudents}
              </p>
              <p className="mt-1 text-xs text-blue-600 font-medium">View directory →</p>
            </Link>

            <Link
              href="/admin/admissions"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Pending Admissions
                </p>
                <UserPlus className="h-5 w-5 text-amber-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data.stats.pendingAdmissions}
              </p>
              <p className="mt-1 text-xs text-blue-600 font-medium">Review applications →</p>
            </Link>

            <Link
              href="/admin/fees"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Fees Collected
                </p>
                <IndianRupee className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                ₹{data.stats.collectedAmount.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pending: ₹{data.stats.pendingAmount.toLocaleString("en-IN")}
              </p>
            </Link>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Today&apos;s Attendance
                </p>
                <CalendarCheck className="h-5 w-5 text-blue-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data.stats.attendanceRate}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.stats.todayMarkedCount} records marked today
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Live WhatsApp Log Preview */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-emerald-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Recent WhatsApp Logs
                  </h2>
                </div>
                <Link
                  href="/admin/notifications"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-3">
                {data.recentLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No notifications logged yet.
                  </p>
                ) : (
                  data.recentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-800">
                          {log.recipientName} ({log.recipientPhone})
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {log.type} • {log.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{log.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* User Management with Revoke & 2-Step Remove */}
            <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Portal Users &amp; Access Control ({data.users.length})
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Revoke access immediately or permanently remove a user (2-step confirmation).
                    </p>
                  </div>
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email, role..."
                    className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-2 pr-3">User</th>
                      <th className="py-2 px-3">Role</th>
                      <th className="py-2 px-3">Access</th>
                      <th className="py-2 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.users
                      .filter((u) => {
                        const q = userSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          u.name.toLowerCase().includes(q) ||
                          u.email.toLowerCase().includes(q) ||
                          (u.phone || "").toLowerCase().includes(q) ||
                          u.role.toLowerCase().includes(q)
                        );
                      })
                      .map((u) => {
                      const isSelf = u.id === data.currentUserId;
                      return (
                        <tr key={u.id}>
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold text-slate-900">{u.name}</p>
                            <p className="text-[11px] text-slate-500">{u.email}</p>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                u.role === "ADMIN"
                                  ? "bg-purple-100 text-purple-800"
                                  : u.role === "TEACHER"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                u.isActive
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {u.isActive ? "ACTIVE" : "REVOKED"}
                            </span>
                          </td>
                          <td className="py-2.5 pl-3 text-right">
                            {isSelf ? (
                              <span className="text-[11px] text-slate-400 italic">You</span>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => handleToggleAccess(u)}
                                  disabled={togglingId === u.id}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors disabled:opacity-50 ${
                                    u.isActive
                                      ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                      : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                  }`}
                                >
                                  {togglingId === u.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : u.isActive ? (
                                    <Ban className="h-3 w-3" />
                                  ) : (
                                    <CheckCircle2 className="h-3 w-3" />
                                  )}
                                  <span>{u.isActive ? "Revoke" : "Restore"}</span>
                                </button>

                                <button
                                  onClick={() => openDeleteModal(u)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100 transition-colors"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2-Step Confirmation Modal for Removing a User */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-red-600 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-base font-bold">
                  Remove User — Confirmation {deleteStep} of 2
                </h3>
              </div>
              <button
                onClick={closeDeleteModal}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {deleteStep === 1 ? (
              <div className="p-6 space-y-4">
                <p className="text-sm text-slate-700">
                  Are you sure you want to remove{" "}
                  <span className="font-bold text-slate-900">{deleteTarget.name}</span> (
                  <span className="font-mono text-xs">{deleteTarget.email}</span>,{" "}
                  {deleteTarget.role}) from the portal?
                </p>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  This will immediately revoke their portal access and delete their account
                  (including any linked student/fee/notice records).
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeDeleteModal}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteStep(2)}
                    className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Yes, Continue (1/2) →
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <p className="text-sm font-semibold text-slate-900">
                  Final Confirmation (2/2):
                </p>
                <p className="text-xs text-slate-600">
                  Type <code className="font-mono font-bold text-red-700">DELETE</code> below
                  to permanently remove <strong>{deleteTarget.name}</strong>. This cannot be
                  undone.
                </p>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-red-500 focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeleteStep(1)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={deleting || confirmText.trim().toUpperCase() !== "DELETE"}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Confirm Permanent Removal</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
