"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { QuickConnectBar } from "@/components/QuickConnectBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import { useToast } from "@/components/ToastProvider";
import { admissionSchema } from "@/lib/validations";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { buildWhatsAppDeepLink } from "@/lib/whatsapp-link";

const CLASSES = [
  "PG",
  "LKG",
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
];

interface SubmissionResult {
  application: {
    applicationNo: string;
    studentName: string;
    classApplying: string;
    parentName: string;
    parentPhone: string;
  };
  notification: {
    message: string;
    provider: string;
    status: string;
  };
}

export default function AdmissionPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    studentName: "",
    classApplying: "Class 5",
    dob: "",
    parentName: "",
    parentPhone: "+91",
    parentEmail: "",
    password: "",
    address: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmissionResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldError(null);

    const parsed = admissionSchema.safeParse(form);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Please check your inputs";
      setFieldError(msg);
      showToast(msg, "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application");
      }

      setSubmitted(data);
      showToast(
        `Application ${data.application.applicationNo} submitted! WhatsApp confirmation sent.`,
        "success"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Submission failed";
      setFieldError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf9] pb-16 md:pb-0">
      <PublicNavbar />
      <QuickConnectBar />
      <EnquiryModal />

      <main className="mx-auto max-w-3xl w-full px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
            <Sparkles className="h-3.5 w-3.5" /> Session 2026–27
          </span>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Online Admission Application
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Submit the form below to receive your unique Application Number and instant
            WhatsApp confirmation.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="h-8 w-8 shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Application Received!
                </h2>
                <p className="text-sm text-slate-600">
                  Your application has been registered for review by Jupiter Public School.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-blue-50 border border-blue-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Application Number
                </p>
                <p className="mt-1 text-2xl font-extrabold text-blue-900">
                  {submitted.application.applicationNo}
                </p>
              </div>
              <div className="text-sm text-slate-700">
                <p>
                  <span className="font-semibold">Student:</span>{" "}
                  {submitted.application.studentName}
                </p>
                <p>
                  <span className="font-semibold">Class:</span>{" "}
                  {submitted.application.classApplying}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <MessageSquare className="h-4 w-4" />
                  Automated WhatsApp Confirmation ({submitted.notification.status})
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  To: {submitted.application.parentPhone}
                </span>
              </div>
              <p className="text-sm text-slate-700 bg-white rounded-lg p-3 border border-slate-200">
                {submitted.notification.message}
              </p>
              <a
                href={buildWhatsAppDeepLink(
                  submitted.application.parentPhone,
                  submitted.notification.message
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open in WhatsApp</span>
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setSubmitted(null);
                  setForm({
                    studentName: "",
                    classApplying: "Class 5",
                    dob: "",
                    parentName: "",
                    parentPhone: "+91",
                    parentEmail: "",
                    password: "",
                    address: "",
                  });
                }}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Submit Another Application
              </button>
              <Link
                href="/"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            {fieldError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {fieldError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Student Full Name *
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Class Applying For *
                </label>
                <div className="relative">
                  <GraduationCap className="h-4 w-4 text-red-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={form.classApplying}
                    onChange={(e) => setForm({ ...form, classApplying: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    {CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Date of Birth *
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-purple-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    required
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Parent / Guardian Name *
                </label>
                <div className="relative">
                  <Users className="h-4 w-4 text-amber-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.parentName}
                    onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    placeholder="e.g. Rajesh Sharma"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Parent WhatsApp Number (+91) *
                </label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={form.parentPhone}
                    onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                    placeholder="+919876543210"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Parent Email Address *
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-indigo-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={form.parentEmail}
                    onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
                    placeholder="parent@example.com"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Create Parent Portal Password *
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-rose-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters (used to sign in once approved)"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Residential Address *
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-red-700 absolute left-3.5 top-3.5" />
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House No, Street, Sector / City"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 transition-all"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Submit Admission Application</span>
                </>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
