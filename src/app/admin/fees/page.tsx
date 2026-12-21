"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { BellRing, Check, Clock, Download, ExternalLink, Loader2, Plus, Send } from "lucide-react";
import { buildWhatsAppDeepLink } from "@/lib/whatsapp-link";

interface FeeItem {
  id: string;
  title: string;
  month: string;
  amount: number;
  dueDate: string;
  status: "PENDING" | "PAID" | "OVERDUE";
  receiptNo: string | null;
  razorpayPaymentId: string | null;
  student: {
    id: string;
    name: string;
    rollNumber: string;
    parentName: string;
    parentPhone: string;
    class: { displayName: string };
  };
}

interface StudentOption {
  id: string;
  name: string;
  rollNumber: string;
  class: { displayName: string };
}

export default function AdminFeesPage() {
  const { showToast } = useToast();
  const [fees, setFees] = useState<FeeItem[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [newFee, setNewFee] = useState({
    studentId: "",
    title: "Tuition Fee - May 2026",
    month: "May 2026",
    amount: "2500",
    dueDate: "2026-05-10",
  });

  async function loadData() {
    try {
      const [feeRes, stuRes] = await Promise.all([
        fetch("/api/fees"),
        fetch("/api/students"),
      ]);
      const feeData = await feeRes.json();
      const stuData = await stuRes.json();
      setFees(feeData.fees || []);
      setStudents(stuData.students || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    Promise.all([
      fetch("/api/fees").then((r) => r.json()),
      fetch("/api/students").then((r) => r.json()),
    ])
      .then(([feeData, stuData]) => {
        setFees(feeData.fees || []);
        setStudents(stuData.students || []);
        if (stuData.students?.length) {
          setNewFee((prev) => ({
            ...prev,
            studentId: prev.studentId || stuData.students[0].id,
          }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSendReminders() {
    setSendingReminders(true);
    try {
      const res = await fetch("/api/cron/fee-reminders", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send reminders");
      showToast(
        `Sent ${data.remindersSent} WhatsApp fee reminders with payment links!`,
        "success"
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setSendingReminders(false);
    }
  }

  async function handleCreateFee(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newFee,
          amount: Number(newFee.amount),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create fee");

      showToast("Fee record created!", "success");
      setShowAdd(false);
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(feeId: string, nextStatus: "PAID" | "PENDING") {
    setUpdatingId(feeId);
    try {
      const res = await fetch(`/api/fees/${feeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");

      showToast(
        nextStatus === "PAID"
          ? `Fee marked as Received (${data.fee.receiptNo})`
          : "Fee marked as Pending",
        "success"
      );
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <AdminShell title="Fee Management & Reminders">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Student Fee Ledger</h2>
            <p className="text-xs text-slate-500">
              Track pending/overdue dues and dispatch automated WhatsApp payment reminders.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              <span>Add Fee Record</span>
            </button>
            <button
              onClick={handleSendReminders}
              disabled={sendingReminders}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              {sendingReminders ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BellRing className="h-4 w-4" />
              )}
              <span>Send Fee Reminders Now</span>
            </button>
          </div>
        </div>

        {showAdd && (
          <form
            onSubmit={handleCreateFee}
            className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs grid grid-cols-1 gap-4 sm:grid-cols-5 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Student</label>
              <select
                value={newFee.studentId}
                onChange={(e) => setNewFee({ ...newFee, studentId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.rollNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Title</label>
              <input
                type="text"
                required
                value={newFee.title}
                onChange={(e) => setNewFee({ ...newFee, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                required
                value={newFee.amount}
                onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={newFee.dueDate}
                onChange={(e) => setNewFee({ ...newFee, dueDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              <span>Create</span>
            </button>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Fee Title</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Mark Status / Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fees.map((fee) => (
                    <tr key={fee.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{fee.student.name}</p>
                        <p className="text-xs text-slate-500">
                          {fee.student.class.displayName} • Roll {fee.student.rollNumber}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{fee.title}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        ₹{fee.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {new Date(fee.dueDate).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            fee.status === "PAID"
                              ? "bg-emerald-100 text-emerald-800"
                              : fee.status === "OVERDUE"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {fee.status === "PAID" ? "RECEIVED" : fee.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {fee.status === "PAID" ? (
                            <>
                              <button
                                onClick={() => handleToggleStatus(fee.id, "PENDING")}
                                disabled={updatingId === fee.id}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                              >
                                {updatingId === fee.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5" />
                                )}
                                <span>Mark Pending</span>
                              </button>
                              <a
                                href={`/api/fees/${fee.id}/receipt`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>{fee.receiptNo || "PDF"}</span>
                              </a>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleToggleStatus(fee.id, "PAID")}
                                disabled={updatingId === fee.id}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {updatingId === fee.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                                <span>Mark Received</span>
                              </button>
                              <a
                                href={buildWhatsAppDeepLink(
                                  fee.student.parentPhone,
                                  `Jupiter Public School Fee Reminder: ${fee.title} of ₹${fee.amount.toLocaleString("en-IN")} for ${fee.student.name} (${fee.student.class.displayName}) is ${fee.status} (Due: ${new Date(fee.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}). We kindly request you to pay it on time.`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                                title="Send reminder via WhatsApp deep link"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
