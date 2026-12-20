"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { resizeImageToDataUrl } from "@/lib/image-resize";
import { ArrowDownAZ, Camera, Loader2, Search, UserPlus, X } from "lucide-react";

interface ClassOption {
  id: string;
  displayName: string;
}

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
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [assigningRolls, setAssigningRolls] = useState(false);

  // Manual Add Existing Student Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    classId: "",
    rollNumber: "",
    dob: "",
    gender: "Male",
    parentName: "",
    parentPhone: "+91",
    parentEmail: "",
    parentPassword: "",
    createInitialFee: true,
  });

  async function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    setSavingStudent(true);
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add student");

      setStudents((prev) => [...prev, data.student]);
      showToast(`Added ${data.student.name} (${data.student.admissionNo})!`, "success");
      setShowAddModal(false);
      setNewStudent({
        name: "",
        classId: classes[0]?.id || "",
        rollNumber: "",
        dob: "",
        gender: "Male",
        parentName: "",
        parentPhone: "+91",
        parentEmail: "",
        parentPassword: "",
        createInitialFee: true,
      });
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to add student", "error");
    } finally {
      setSavingStudent(false);
    }
  }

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
    Promise.all([
      fetch("/api/students").then((r) => r.json()),
      fetch("/api/classes").then((r) => r.json()),
    ])
      .then(([sData, cData]) => {
        setStudents(sData.students || []);
        const clsList: ClassOption[] = cData.classes || [];
        setClasses(clsList);
        if (clsList.length > 0) {
          setNewStudent((prev) => ({ ...prev, classId: clsList[0].id }));
        }
      })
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
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Existing Student</span>
            </button>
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

      {/* Add Existing Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-blue-700 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Add Existing Student Manually</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    placeholder="e.g. Aarav Kumar"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Class *
                  </label>
                  <select
                    value={newStudent.classId}
                    onChange={(e) => setNewStudent({ ...newStudent, classId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={newStudent.dob}
                    onChange={(e) => setNewStudent({ ...newStudent, dob: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Gender
                  </label>
                  <select
                    value={newStudent.gender}
                    onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Roll Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={newStudent.rollNumber}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, rollNumber: e.target.value })
                    }
                    placeholder="Leave blank to assign alphabetically"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Parent Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStudent.parentName}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, parentName: e.target.value })
                    }
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Parent WhatsApp (+91) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newStudent.parentPhone}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, parentPhone: e.target.value })
                    }
                    placeholder="+919876543210"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Parent Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newStudent.parentEmail}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, parentEmail: e.target.value })
                    }
                    placeholder="parent@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Parent Portal Password (Optional — defaults to Parent@123 if new)
                </label>
                <input
                  type="password"
                  value={newStudent.parentPassword}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, parentPassword: e.target.value })
                  }
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newStudent.createInitialFee}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, createInitialFee: e.target.checked })
                  }
                />
                <span>Create current month tuition fee record automatically</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingStudent && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Student</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
