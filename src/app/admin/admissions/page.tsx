"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { Check, Loader2, X } from "lucide-react";

interface Application {
  id: string;
  applicationNo: string;
  studentName: string;
  classApplying: string;
  dob: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export default function AdminAdmissionsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  async function loadApplications() {
    try {
      const res = await fetch("/api/admissions");
      const data = await res.json();
      setApplications(data.applications || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/admissions")
      .then((r) => r.json())
      .then((d) => setApplications(d.applications || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleAction(id: string, action: "APPROVE" | "REJECT") {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      showToast(
        action === "APPROVE"
          ? `Approved! Enrolled (${data.student?.admissionNo}). Roll numbers can be assigned alphabetically after admissions close.`
          : "Application rejected and parent notified.",
        "success"
      );
      await loadApplications();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <AdminShell title="Admission Applications">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Online Admission Queue
            </h2>
            <p className="text-xs text-slate-500">
              Approving an application automatically enrolls the student, creates Parent login
              credentials, and sends a WhatsApp confirmation.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No admission applications found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="py-3 px-4">App No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Parent &amp; WhatsApp</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-700">
                      {app.applicationNo}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{app.studentName}</p>
                      <p className="text-xs text-slate-500">
                        DOB: {new Date(app.dob).toLocaleDateString("en-IN")}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {app.classApplying}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">{app.parentName}</p>
                      <p className="text-xs text-slate-500">
                        {app.parentPhone} • {app.parentEmail}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          app.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : app.status === "REJECTED"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {app.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleAction(app.id, "APPROVE")}
                            disabled={processingId === app.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {processingId === app.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleAction(app.id, "REJECT")}
                            disabled={processingId === app.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
