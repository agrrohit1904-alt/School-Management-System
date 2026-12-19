"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { ExternalLink, MessageSquare, RefreshCw } from "lucide-react";
import { buildWhatsAppDeepLink } from "@/lib/whatsapp-link";

interface LogItem {
  id: string;
  recipientName: string;
  recipientPhone: string;
  channel: string;
  provider: string;
  type: string;
  message: string;
  status: string;
  metadata?: { deepLink?: string } | null;
  createdAt: string;
}

export default function AdminNotificationsPage() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadLogs() {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      setLogs(data.logs || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="WhatsApp & Notification Log">
      <div className="space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-emerald-900">
              WhatsApp Deep Links (wa.me) &amp; Twilio Ready
            </p>
            <p className="text-xs text-emerald-800 mt-0.5">
              Click <strong>Open WhatsApp</strong> on any log entry below to send the
              pre-filled message immediately, or configure Twilio env vars for automatic
              sending.
            </p>
          </div>
          <button
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs divide-y divide-slate-100">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No notifications logged yet.
            </div>
          ) : (
            logs.map((log) => {
              const deepLink =
                log.metadata?.deepLink ||
                buildWhatsAppDeepLink(log.recipientPhone, log.message);
              return (
                <div key={log.id} className="p-4 sm:p-5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm font-bold text-slate-900">
                        {log.recipientName}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {log.recipientPhone}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                        {log.type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          log.status === "SENT"
                            ? "bg-emerald-100 text-emerald-800"
                            : log.status === "FAILED"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {log.provider} • {log.status}
                      </span>
                      <a
                        href={deepLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Open WhatsApp</span>
                      </a>
                    </div>
                  </div>
                  <p className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700">
                    {log.message}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AdminShell>
  );
}
