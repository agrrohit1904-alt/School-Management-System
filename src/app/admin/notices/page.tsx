"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { noticeSchema } from "@/lib/validations";
import { Bell, ExternalLink, Loader2, Send } from "lucide-react";

interface NoticeItem {
  id: string;
  title: string;
  body: string;
  audience: string;
  channel: string;
  createdAt: string;
  createdBy: { name: string };
}

const AUDIENCES = [
  { value: "ALL", label: "All Parents" },
  { value: "CLASS_PG_UKG", label: "Pre-Primary (PG–UKG)" },
  { value: "CLASS_1_5", label: "Primary (Class 1–5)" },
  { value: "CLASS_6_10", label: "Secondary (Class 6–10)" },
  { value: "CLASS_1_10", label: "Class 1–10" },
  { value: "PG", label: "PG" },
  { value: "LKG", label: "LKG" },
  { value: "UKG", label: "UKG" },
  { value: "Class 1", label: "Class 1" },
  { value: "Class 2", label: "Class 2" },
  { value: "Class 3", label: "Class 3" },
  { value: "Class 4", label: "Class 4" },
  { value: "Class 5", label: "Class 5" },
  { value: "Class 6", label: "Class 6" },
  { value: "Class 7", label: "Class 7" },
  { value: "Class 8", label: "Class 8" },
  { value: "Class 9", label: "Class 9" },
  { value: "Class 10", label: "Class 10" },
];

interface DispatchedLog {
  id: string;
  recipientName: string;
  recipientPhone: string;
  metadata?: { deepLink?: string } | null;
}

export default function AdminNoticesPage() {
  const { showToast } = useToast();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [dispatchedLinks, setDispatchedLinks] = useState<DispatchedLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [form, setForm] = useState({
    title: "",
    body: "",
    audience: "ALL",
    channel: "BOTH" as "IN_APP" | "WHATSAPP" | "BOTH",
  });

  async function loadNotices() {
    try {
      const res = await fetch("/api/notices");
      const data = await res.json();
      setNotices(data.notices || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/notices")
      .then((r) => r.json())
      .then((d) => setNotices(d.notices || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    const parsed = noticeSchema.safeParse(form);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || "Invalid notice", "error");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to broadcast");

      showToast(
        `Notice published! ${data.dispatchedCount > 0 ? `${data.dispatchedCount} WhatsApp deep links ready.` : ""}`,
        "success"
      );
      setDispatchedLinks(data.notifications || []);
      setForm({ title: "", body: "", audience: "ALL", channel: "BOTH" });
      await loadNotices();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <AdminShell title="1-Click Broadcast Notice System">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Composer */}
        <form
          onSubmit={handleBroadcast}
          className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 self-start"
        >
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Compose Notice</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Notice Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Holiday Notice — Republic Day"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Audience Filter
              </label>
              <select
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {AUDIENCES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Delivery Channel
              </label>
              <select
                value={form.channel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    channel: e.target.value as "IN_APP" | "WHATSAPP" | "BOTH",
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="BOTH">Both (Portal + WhatsApp)</option>
                <option value="IN_APP">In-App Portal Only</option>
                <option value="WHATSAPP">WhatsApp Only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Message Body *
            </label>
            <textarea
              rows={4}
              required
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Write your announcement for parents..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Send to All Parents</span>
          </button>

          {dispatchedLinks.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2">
              <p className="text-xs font-bold text-emerald-800">
                WhatsApp Deep Links ({dispatchedLinks.length})
              </p>
              <div className="max-h-44 overflow-y-auto space-y-1.5">
                {dispatchedLinks.map((log) => (
                  <a
                    key={log.id}
                    href={log.metadata?.deepLink || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg bg-white border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <span>
                      {log.recipientName} ({log.recipientPhone})
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* History */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">Published Notices</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">
                        {n.audience}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        {n.channel}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{n.body}</p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Sent by {n.createdBy.name} •{" "}
                    {new Date(n.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
