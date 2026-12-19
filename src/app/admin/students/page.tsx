"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { resizeImageToDataUrl } from "@/lib/image-resize";
import { ArrowDownAZ, Camera, Loader2, Search } from "lucide-react";

interface StudentItem {
  id: string;
  name: string;
  rollNumber: string | null;
  admissionNo: string;
  dob: string;
  gender: string | null;
  photoUrl: string | null;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  class: { displayName: string };
}

export default function AdminStudentsPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [assigningRolls, setAssigningRolls] = useState(false);

  async function handleAssignAlphabeticalRolls() {
    setAssigningRolls(true);
    try {
      const res = await fetch("/api/admin/students/assign-roll-numbers", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to assign roll numbers");

      setStudents(data.students || []);
      showToast(
        `Admissions closed! Assigned alphabetical roll numbers to ${data.assignedCount} student(s).`,
        "success"
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setAssigningRolls(false);
    }
  }

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      .then((d) => setStudents(d.students || []))
      .finally(() => setLoading(false));
  }, []);

  async function handlePhotoChange(studentId: string, file?: File) {
    if (!file) return;
    setUploadingId(studentId);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 400);
      const res = await fetch(`/api/students/${studentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, photoUrl: data.student.photoUrl } : s))
      );
      showToast("Student photograph updated!", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploadingId(null);
    }
  }

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      (s.rollNumber || "").toLowerCase().includes(query.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(query.toLowerCase()) ||
      s.class.displayName.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AdminShell title="Student Directory & Photographs">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by student name, roll number, or class..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-500">
              {filtered.length} Student(s)
            </span>
            <button
              onClick={handleAssignAlphabeticalRolls}
              disabled={assigningRolls || students.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {assigningRolls ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowDownAZ className="h-4 w-4" />
              )}
              <span>Close Admissions &amp; Assign Alphabetical Roll Nos</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No students found. Approve an admission application to enroll students.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((stu) => (
              <div
                key={stu.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    {stu.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={stu.photoUrl}
                        alt={stu.name}
                        className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-extrabold">
                        {stu.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {stu.name}
                      </h3>
                    </div>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">
                      {stu.class.displayName} •{" "}
                      {stu.rollNumber ? `Roll #${stu.rollNumber}` : "Roll Pending"}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {stu.admissionNo}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs space-y-1 text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">DOB:</span>{" "}
                    {new Date(stu.dob).toLocaleDateString("en-IN")}
                    {stu.gender ? ` • ${stu.gender}` : ""}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Parent:</span>{" "}
                    {stu.parentName} ({stu.parentPhone})
                  </p>
                </div>

                <label className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer transition-colors">
                  {uploadingId === stu.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {uploadingId === stu.id
                      ? "Uploading..."
                      : stu.photoUrl
                        ? "Change Photograph"
                        : "Upload Photograph"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handlePhotoChange(stu.id, e.target.files?.[0])}
                    disabled={uploadingId === stu.id}
                    className="hidden"
                  />
                </label>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
