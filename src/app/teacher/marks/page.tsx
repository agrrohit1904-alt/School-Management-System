"use client";

import React, { useEffect, useState } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { useToast } from "@/components/ToastProvider";
import { Loader2, Save } from "lucide-react";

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

const DEFAULT_SUBJECTS = [
  "English",
  "Mathematics",
  "Science",
  "Hindi",
  "Social Studies",
];

export default function TeacherMarksPage() {
  const { showToast } = useToast();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [studentId, setStudentId] = useState("");
  const [examTerm, setExamTerm] = useState("Annual Result 2026");
  const [marks, setMarks] = useState<Record<string, number>>({
    English: 85,
    Mathematics: 90,
    Science: 88,
    Hindi: 82,
    "Social Studies": 84,
  });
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!studentId) return;
    setSaving(true);
    try {
      const entries = DEFAULT_SUBJECTS.map((subject) => ({
        subject,
        marksObtained: Number(marks[subject] ?? 0),
        maxMarks: 100,
      }));

      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, examTerm, entries }),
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
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Subject Marks (Out of 100)
          </p>
          {DEFAULT_SUBJECTS.map((subject) => (
            <div
              key={subject}
              className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-2.5 border border-slate-200"
            >
              <span className="text-sm font-semibold text-slate-800">{subject}</span>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={marks[subject] ?? 0}
                onChange={(e) =>
                  setMarks({ ...marks, [subject]: Number(e.target.value) })
                }
                className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-center font-bold"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving || !studentId}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-700 px-6 py-2.5 text-sm font-bold text-white hover:from-red-900 hover:to-red-800 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Marks &amp; Publish Result</span>
        </button>
      </form>
    </TeacherShell>
  );
}
