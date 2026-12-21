"use client";

import React, { useEffect, useState } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { useToast } from "@/components/ToastProvider";
import { BellRing, Check, ExternalLink, Loader2, Save } from "lucide-react";
import { buildWhatsAppDeepLink } from "@/lib/whatsapp-link";

interface ClassOption {
  id: string;
  displayName: string;
}

interface StudentRow {
  id: string;
  rollNumber: string;
  name: string;
  parentName: string;
  parentPhone: string;
  status: "PRESENT" | "ABSENT";
  notifiedAt: string | null;
}

export default function TeacherAttendancePage() {
  const { showToast } = useToast();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notifying, setNotifying] = useState(false);

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      .then((d) => {
        const list: ClassOption[] = d.classes || [];
        setClasses(list);
        const class5 = list.find((c) => c.displayName.includes("Class 5")) || list[0];
        if (class5) setSelectedClass(class5.id);
      });
  }, []);

  async function loadAttendance(classId: string, targetDate: string) {
    if (!classId) return;
    try {
      const res = await fetch(
        `/api/attendance?classId=${encodeURIComponent(classId)}&date=${encodeURIComponent(targetDate)}`
      );
      const data = await res.json();
      setStudents(
        (data.students || []).map((s: Omit<StudentRow, "status"> & { status: "PRESENT" | "ABSENT" | null }) => ({
          ...s,
          status: s.status || "PRESENT",
        }))
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedClass || !date) return;
    fetch(
      `/api/attendance?classId=${encodeURIComponent(selectedClass)}&date=${encodeURIComponent(date)}`
    )
      .then((r) => r.json())
      .then((data) => {
        setStudents(
          (data.students || []).map(
            (s: Omit<StudentRow, "status"> & { status: "PRESENT" | "ABSENT" | null }) => ({
              ...s,
              status: s.status || "PRESENT",
            })
          )
        );
      })
      .finally(() => setLoading(false));
  }, [selectedClass, date]);

  function toggleStatus(studentId: string, status: "PRESENT" | "ABSENT") {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    );
  }

  async function handleSave() {
    if (!selectedClass || students.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: selectedClass,
          date,
          records: students.map((s) => ({ studentId: s.id, status: s.status })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      showToast(`Attendance saved for ${data.saved} students!`, "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleNotifyAbsentees() {
    setNotifying(true);
    try {
      // Save latest toggles first
      await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: selectedClass,
          date,
          records: students.map((s) => ({ studentId: s.id, status: s.status })),
        }),
      });

      const res = await fetch("/api/cron/absentee-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, classId: selectedClass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to notify");

      showToast(
        data.notificationsSent > 0
          ? `Sent ${data.notificationsSent} WhatsApp absentee alerts to parents!`
          : "No absent students found for this date.",
        data.notificationsSent > 0 ? "success" : "info"
      );
      await loadAttendance(selectedClass, date);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Notification failed", "error");
    } finally {
      setNotifying(false);
    }
  }

  const absentCount = students.filter((s) => s.status === "ABSENT").length;

  return (
    <TeacherShell title="Daily Attendance & 10:00 AM Absentee Alerts">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Select Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white min-w-[160px]"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleSave}
              disabled={saving || students.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Save Attendance</span>
            </button>
            <button
              onClick={handleNotifyAbsentees}
              disabled={notifying || students.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {notifying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BellRing className="h-4 w-4" />
              )}
              <span>Notify Absentee Parents ({absentCount})</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No students enrolled in this class yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {students.map((stu) => (
                <div
                  key={stu.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        #{stu.rollNumber}
                      </span>
                      <span className="font-semibold text-slate-900">{stu.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Parent: {stu.parentName} ({stu.parentPhone})
                      {stu.notifiedAt && (
                        <span className="ml-2 text-emerald-700 font-medium">
                          • Alert Sent
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(stu.id, "PRESENT")}
                      className={`inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                        stu.status === "PRESENT"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {stu.status === "PRESENT" && <Check className="h-3.5 w-3.5" />}
                      <span>P (Present)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStatus(stu.id, "ABSENT")}
                      className={`inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                        stu.status === "ABSENT"
                          ? "bg-red-600 text-white shadow-xs"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <span>A (Absent)</span>
                    </button>
                    {stu.status === "ABSENT" && (
                      <a
                        href={buildWhatsAppDeepLink(
                          stu.parentPhone,
                          `Jupiter Public School Absentee Alert (${date}): Your ward ${stu.name} (Roll No: ${stu.rollNumber}) was marked ABSENT today. Please contact the class teacher if unplanned.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </TeacherShell>
  );
}
