"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PublicNavbar } from "@/components/PublicNavbar";
import { useToast } from "@/components/ToastProvider";
import { KeyRound, Loader2, MailCheck } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [purpose, setPurpose] = useState<"RESET_PASSWORD" | "EMAIL_VERIFY">("RESET_PASSWORD");
  const [step, setStep] = useState<"REQUEST" | "VERIFY">("REQUEST");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SEND", email, purpose }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      showToast(data.message, "success");
      setStep("VERIFY");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to send OTP", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (purpose === "RESET_PASSWORD") {
      if (newPassword.length < 6) {
        showToast("Password must be at least 6 characters", "error");
        return;
      }
      if (newPassword !== confirmPassword) {
        showToast("Passwords do not match", "error");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY",
          email,
          otp,
          purpose,
          ...(purpose === "RESET_PASSWORD" ? { newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP verification failed");

      showToast(data.message, "success");
      router.push("/login");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Verification failed", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              {purpose === "RESET_PASSWORD" ? (
                <KeyRound className="h-6 w-6" />
              ) : (
                <MailCheck className="h-6 w-6" />
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">
              {purpose === "RESET_PASSWORD" ? "Reset Password via OTP" : "Verify Email via OTP"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Receive a 6-digit OTP on your email (valid for 5 minutes).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setPurpose("RESET_PASSWORD");
                setStep("REQUEST");
              }}
              className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${
                purpose === "RESET_PASSWORD"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Reset Password
            </button>
            <button
              type="button"
              onClick={() => {
                setPurpose("EMAIL_VERIFY");
                setStep("REQUEST");
              }}
              className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${
                purpose === "EMAIL_VERIFY"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Verify Email
            </button>
          </div>

          {step === "REQUEST" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Send 6-Digit OTP</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  6-Digit OTP (Sent to {email})
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center text-lg font-mono tracking-widest focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {purpose === "RESET_PASSWORD" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {purpose === "RESET_PASSWORD" ? "Verify OTP & Reset Password" : "Verify Email"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStep("REQUEST")}
                className="w-full text-xs font-semibold text-slate-500 hover:text-blue-600"
              >
                ← Change email or resend OTP
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-xs text-slate-500">
            <Link href="/login" className="font-semibold text-blue-600 hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
