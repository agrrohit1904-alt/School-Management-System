"use client";

import React, { useEffect, useState } from "react";
import { ParentShell } from "@/components/ParentShell";
import { useToast } from "@/components/ToastProvider";
import { Award, Download, Loader2 } from "lucide-react";

interface ChildOption {
  id: string;
  name: string;
  rollNumber: string;
  class: { displayName: string };
}

interface ResultData {
  student: {
    id: string;
    name: string;
    rollNumber: string;
    admissionNo: string;
    className: string;
    parentName: string;
  };
  examTerm: string;
  subjects: {
    id: string;
    subject: string;
    marksObtained: number;
    maxMarks: number;
    grade: string;
    remarks: string | null;
  }[];
  summary: {
    totalObtained: number;
    totalMax: number;
    percentage: number;
    overallGrade: string;
    resultStatus: "PASS" | "FAIL";
  };
}

const TERMS = ["Annual Result 2026", "Mid-Term 2025"];

export default function ParentResultsPage() {
  const { showToast } = useToast();
  const [children, setChildren] = useState<ChildOption[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [examTerm, setExamTerm] = useState("Annual Result 2026");
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [loadingResult, setLoadingResult] = useState(false);
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      .then((d) => {
        const list: ChildOption[] = d.students || [];
        setChildren(list);
        if (list.length > 0) {
          setSelectedStudentId(list[0].id);
        }
      })
      .finally(() => setLoadingChildren(false));
  }, []);

  useEffect(() => {
    if (!selectedStudentId || !examTerm) return;
    let cancelled = false;
    fetch(
      `/api/results?studentId=${encodeURIComponent(selectedStudentId)}&examTerm=${encodeURIComponent(examTerm)}`
    )
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setResult(null);
          setError(data.error || "No results published for this term yet.");
        } else {
          setError(null);
          setResult(data);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Failed to load results");
      })
      .finally(() => {
        if (!cancelled) setLoadingResult(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedStudentId, examTerm]);

  function handleDownloadPdf() {
    if (!result) return;
    window.open(
      `/api/results/pdf?studentId=${encodeURIComponent(result.student.id)}&examTerm=${encodeURIComponent(result.examTerm)}`,
      "_blank"
    );
  }

  return (
    <ParentShell title="Ward Exam Results & Report Cards">
      <div className="space-y-6">
        {loadingChildren ? (
          <div className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
        ) : children.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No enrolled students are linked to your parent account yet.
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  Select Ward
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => {
                    setLoadingResult(true);
                    setSelectedStudentId(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.class.displayName} • Roll {c.rollNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 w-full">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  Exam Term
                </label>
                <select
                  value={examTerm}
                  onChange={(e) => {
                    setLoadingResult(true);
                    setExamTerm(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {TERMS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {loadingResult && (
                <div className="flex items-center gap-2 text-xs font-medium text-blue-600 py-2.5">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading...</span>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800 flex items-center gap-3">
                <Award className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {result && (
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="bg-blue-700 px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                      {result.examTerm}
                    </p>
                    <h2 className="text-xl font-bold mt-0.5">{result.student.name}</h2>
                    <p className="text-sm text-blue-100">
                      Roll No: {result.student.rollNumber} • {result.student.className}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      handleDownloadPdf();
                      showToast("Downloading PDF Report Card...", "info");
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700 shadow hover:bg-blue-50 transition-colors self-start sm:self-center"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download PDF</span>
                  </button>
                </div>

                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                          <th className="py-3 pr-4">Subject</th>
                          <th className="py-3 px-4 text-center">Max Marks</th>
                          <th className="py-3 px-4 text-center">Marks Obtained</th>
                          <th className="py-3 px-4 text-center">Grade</th>
                          <th className="py-3 pl-4">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.subjects.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-4 font-semibold text-slate-900">
                              {sub.subject}
                            </td>
                            <td className="py-3 px-4 text-center text-slate-600">
                              {sub.maxMarks}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-slate-900">
                              {sub.marksObtained}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                                {sub.grade}
                              </span>
                            </td>
                            <td className="py-3 pl-4 text-slate-600">
                              {sub.remarks || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-6">
                      <div>
                        <p className="text-xs text-slate-500">Total Marks</p>
                        <p className="text-lg font-bold text-slate-900">
                          {result.summary.totalObtained} / {result.summary.totalMax}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Overall Percentage</p>
                        <p className="text-lg font-bold text-blue-700">
                          {result.summary.percentage}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Overall Grade</p>
                        <p className="text-lg font-bold text-slate-900">
                          {result.summary.overallGrade}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-4 py-1.5 text-sm font-extrabold tracking-wide ${
                        result.summary.resultStatus === "PASS"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          : "bg-red-100 text-red-800 border border-red-200"
                      }`}
                    >
                      {result.summary.resultStatus}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ParentShell>
  );
}
