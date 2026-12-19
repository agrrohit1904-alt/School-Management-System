"use client";

import React, { useEffect, useState } from "react";
import { ParentShell } from "@/components/ParentShell";
import { CalendarCheck, CheckCircle2, XCircle } from "lucide-react";

interface AttendanceItem {
  id: string;
  date: string;
  status: "PRESENT" | "ABSENT";
  student: {
    name: string;
    rollNumber: string;
    class: { displayName: string };
  };
}

export default function ParentAttendancePage() {
  const [records, setRecords] = useState<AttendanceItem[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PRESENT" | "ABSENT">("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/attendance")
      .then((r) => r.json())
      .then((d) => setRecords(d.records || []))
      .finally(() => setLoading(false));
  }, []);

  const presentCount = records.filter((r) => r.status === "PRESENT").length;
  const absentCount = records.filter((r) => r.status === "ABSENT").length;
  const pct = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 100;

  const visible =
    filter === "ALL" ? records : records.filter((r) => r.status === filter);

  return (
    <ParentShell title="Child Attendance Record">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Overall Attendance Rate
              </p>
              <div className="flex items-center gap-3">
                <p className="text-2xl font-extrabold text-slate-900">{pct}%</p>
                <span className="text-xs text-slate-500">
                  ({presentCount} Present • {absentCount} Absent)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {(["ALL", "PRESENT", "ABSENT"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === tab
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "ALL"
                  ? `All (${records.length})`
                  : tab === "PRESENT"
                    ? `Present (${presentCount})`
                    : `Absent (${absentCount})`}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Streak Strip */}
        {records.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Recent Attendance Timeline
            </p>
            <div className="flex flex-wrap gap-2">
              {records.slice(0, 14).map((rec) => (
                <div
                  key={rec.id}
                  title={`${rec.date}: ${rec.status}`}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold border ${
                    rec.status === "PRESENT"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {rec.status === "PRESENT" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  <span className="font-mono">{rec.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No attendance records match this filter.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">
                      {rec.date}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rec.student.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {rec.student.class.displayName}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          rec.status === "PRESENT"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ParentShell>
  );
}
