"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ParentShell } from "@/components/ParentShell";
import { useToast } from "@/components/ToastProvider";
import { resizeImageToDataUrl } from "@/lib/image-resize";
import {
  Award,
  Calendar,
  CalendarCheck,
  Camera,
  CreditCard,
  Loader2,
  Mail,
  Phone,
  User,
} from "lucide-react";

interface StudentProfile {
  id: string;
  name: string;
  rollNumber: string;
  admissionNo: string;
  dob: string;
  gender: string | null;
  photoUrl: string | null;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  status: string;
  class: { displayName: string };
}

export default function ParentStudentProfilePage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      .then((d) => {
        const list: StudentProfile[] = d.students || [];
        setStudents(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const current = students.find((s) => s.id === selectedId) || students[0];

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !current) return;
    setUploading(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 400);
      const res = await fetch(`/api/students/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setStudents((prev) =>
        prev.map((s) => (s.id === current.id ? { ...s, photoUrl: data.student.photoUrl } : s))
      );
      showToast("Student photograph updated!", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to upload photo", "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <ParentShell title="Student Profile & Photograph">
      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      ) : !current ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No enrolled students linked to your account yet.
        </div>
      ) : (
        <div className="space-y-6">
          {students.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {students.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                    s.id === current.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {s.name} ({s.class.displayName})
                </button>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-8 text-white flex flex-col sm:flex-row items-center gap-6">
              <div className="relative group">
                {current.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current.photoUrl}
                    alt={current.name}
                    className="h-28 w-28 rounded-2xl object-cover border-4 border-white/80 shadow-md bg-white"
                  />
                ) : (
                  <div className="h-28 w-28 rounded-2xl border-4 border-white/80 bg-white/15 flex items-center justify-center text-3xl font-extrabold text-white">
                    {current.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <label className="mt-2 sm:mt-0 sm:absolute -bottom-2 -right-2 inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-bold text-blue-700 shadow cursor-pointer hover:bg-blue-50">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  <span>{uploading ? "Saving..." : "Photo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="rounded-full bg-emerald-400/20 border border-emerald-300/40 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100">
                    {current.status}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
                    {current.class.displayName}
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{current.name}</h2>
                <p className="text-sm text-blue-100 mt-0.5">
                  Roll No: <span className="font-bold text-white">{current.rollNumber}</span> •
                  Admission No:{" "}
                  <span className="font-mono font-bold text-white">
                    {current.admissionNo}
                  </span>
                </p>
              </div>
            </div>

            {/* Details Grid */}
            <div className="p-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Student Information
                </h3>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <User className="h-4 w-4 text-blue-600" /> Full Name
                    </span>
                    <span className="font-semibold text-slate-900">{current.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-600" /> Date of Birth
                    </span>
                    <span className="font-semibold text-slate-900">
                      {new Date(current.dob).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Gender</span>
                    <span className="font-semibold text-slate-900">
                      {current.gender || "Not specified"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Parent / Guardian Contact
                </h3>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <User className="h-4 w-4 text-blue-600" /> Guardian Name
                    </span>
                    <span className="font-semibold text-slate-900">
                      {current.parentName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Phone className="h-4 w-4 text-blue-600" /> WhatsApp / Phone
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      {current.parentPhone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Mail className="h-4 w-4 text-blue-600" /> Email
                    </span>
                    <span className="font-semibold text-slate-900 truncate max-w-[200px]">
                      {current.parentEmail}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex flex-wrap gap-3">
              <Link
                href="/results"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Award className="h-4 w-4" />
                <span>View Report Card</span>
              </Link>
              <Link
                href="/portal/attendance"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <CalendarCheck className="h-4 w-4 text-emerald-600" />
                <span>Attendance</span>
              </Link>
              <Link
                href="/portal/fees"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <CreditCard className="h-4 w-4 text-blue-600" />
                <span>Fee Status</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </ParentShell>
  );
}
