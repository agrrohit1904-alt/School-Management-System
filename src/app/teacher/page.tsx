import Link from "next/link";
import { TeacherShell } from "@/components/TeacherShell";
import { Award, CalendarCheck, ArrowRight } from "lucide-react";

export default function TeacherHomePage() {
  return (
    <TeacherShell title="Teacher Workspace">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Link
          href="/teacher/attendance"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-300 transition-all"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Daily Class Attendance &amp; Absentee Alerts
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Mark Present/Absent with one-tap toggles and notify absentee parents via
            WhatsApp in one click.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
            Open Attendance <ArrowRight className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/teacher/marks"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-300 transition-all"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Award className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Exam Marks &amp; Report Cards
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter or update subject-wise marks for Mid-Term and Annual exams. Grades are
            calculated automatically.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
            Enter Marks <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </div>
    </TeacherShell>
  );
}
