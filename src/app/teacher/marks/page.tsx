"use client";

import React, { useEffect, useState } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { useToast } from "@/components/ToastProvider";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";

interface ClassOption {
  id: string;
  displayName: string;
}

interface StudentOption {
  id: string;
  rollNumber: string | null;
  name: string;
  classId: string;
  class: { displayName: string };
}

interface SubjectRow {
  subject: string;
  marksObtained: number;
  maxMarks: number;
}

const INITIAL_SUBJECTS: SubjectRow[] = [
  { subject: "English", marksObtained: 85, maxMarks: 100 },
  { subject: "Mathematics", marksObtained: 90, maxMarks: 100 },
  { subject: "Science", marksObtained: 88, maxMarks: 100 },
  { subject: "Hindi", marksObtained: 82, maxMarks: 100 },
  { subject: "Social Studies", marksObtained: 84, maxMarks: 100 },
];

export default function TeacherMarksPage() {
  const { showToast } = useToast();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [studentId, setStudentId] = useState("");
  const [examTerm, setExamTerm] = useState("Annual Result 2026");
  const [subjectRows, setSubjectRows] = useState<SubjectRow[]>(INITIAL_SUBJECTS);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/classes").then((r) => r.json()),
      fetch("/api/students").then((r) => r.json()),
    ]).then(([cData, sData]) => {
      const clsList: ClassOption[] = cData.classes || [];
      const stuList: StudentOption[] = sData.students || [];
      setClasses(clsList);
      setStudents(stuList);

      if (clsList.length > 0) {
        const firstClassWithStudents =
          clsList.find((c) => stuList.some((s) => s.classId === c.id)) || clsList[0];
        setSelectedClassId(firstClassWithStudents.id);
        const firstStu = stuList.find((s) => s.classId === firstClassWithStudents.id);
        setStudentId(firstStu ? firstStu.id : "");
      }
    });
  }, []);

  const classStudents = students.filter((s) => s.classId === selectedClassId);

  function handleClassChange(nextClassId: string) {
    setSelectedClassId(nextClassId);
    const firstStu = students.find((s) => s.classId === nextClassId);
    setStudentId(firstStu ? firstStu.id : "");
  }

  function handleAddSubject() {
    const trimmed = newSubjectName.trim();
    if (!trimmed) {
      showToast("Enter a subject name first", "error");
      return;
    }
    if (subjectRows.some((r) => r.subject.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`${trimmed} is already in the list`, "error");
      return;
    }
    setSubjectRows((prev) => [
      ...prev,
      { subject: trimmed, marksObtained: 0, maxMarks: 100 },
    ]);
    setNewSubjectName("");
  }

  function handleRemoveSubject(subjectName: string) {
    if (subjectRows.length <= 1) {
      showToast("At least one subject is required", "error");
      return;
    }
    setSubjectRows((prev) => prev.filter((r) => r.subject !== subjectName));
  }

  function handleMarkChange(index: number, field: "marksObtained" | "maxMarks", value: number) {
    setSubjectRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!studentId || subjectRows.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          examTerm,
          entries: subjectRows.map((r) => ({
            subject: r.subject,
            marksObtained: Number(r.marksObtained),
            maxMarks: Number(r.maxMarks) || 100,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save marks");

      showToast("Exam marks saved & Report Card updated!", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <TeacherShell title="Enter & Update Exam Marks">
      <form
        onSubmit={handleSave}
        className="max-w-3xl rounded-2xl border border-amber-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Select Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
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
              Select Student
            </label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={classStudents.length === 0}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white disabled:bg-slate-100"
            >
              {classStudents.length === 0 ? (
                <option value="">No students in this class</option>
              ) : (
                classStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.rollNumber ? `Roll #${s.rollNumber} — ` : ""}
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Exam Term
            </label>
            <select
              value={examTerm}
              onChange={(e) => setExamTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
            >
              <option value="Annual Result 2026">Annual Result 2026</option>
              <option value="Mid-Term 2025">Mid-Term 2025</option>
            </select>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Subjects ({subjectRows.length})
            </p>
            <span className="text-[11px] text-slate-400">Marks / Max Marks</span>
          </div>

          {subjectRows.map((row, index) => (
            <div
              key={row.subject}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5 border border-slate-200"
            >
              <span className="text-sm font-semibold text-slate-800 flex-1 min-w-[140px]">
                {row.subject}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={row.maxMarks}
                  required
                  value={row.marksObtained}
                  onChange={(e) =>
                    handleMarkChange(index, "marksObtained", Number(e.target.value))
                  }
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-center font-bold"
                  aria-label={`${row.subject} marks obtained`}
                />
                <span className="text-slate-400 text-xs">/</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={row.maxMarks}
                  onChange={(e) =>
                    handleMarkChange(index, "maxMarks", Number(e.target.value))
                  }
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-center text-slate-600"
                  aria-label={`${row.subject} max marks`}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSubject(row.subject)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                  title={`Remove ${row.subject}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Add Custom Subject */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <input
              type="text"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSubject();
                }
              }}
              placeholder="Add subject (e.g. Computer, Sanskrit, GK)..."
              className="flex-1 min-w-[200px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddSubject}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-red-900 hover:bg-amber-100 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Subject</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || !studentId || subjectRows.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-700 px-6 py-2.5 text-sm font-bold text-white hover:from-red-900 hover:to-red-800 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Marks &amp; Publish Result</span>
        </button>
      </form>
    </TeacherShell>
  );
}
