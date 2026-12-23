"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { Eye, EyeOff, Loader2, Megaphone, Send, Trash2 } from "lucide-react";

interface LatestUpdateItem {
  id: string;
  title: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminLatestUpdatesPage() {
  const { showToast } = useToast();
  const [updates, setUpdates] = useState<LatestUpdateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadUpdates() {
    try {
      const res = await fetch("/api/admin/updates");
      const data = await res.json();
      setUpdates(data.updates || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUpdates();
  }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 3) {
      showToast("Please enter at least 3 characters", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish update");

      showToast("Latest update published to homepage!", "success");
      setTitle("");
      await loadUpdates();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to publish", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item: LatestUpdateItem) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/updates/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setUpdates((prev) =>
        prev.map((u) => (u.id === item.id ? { ...u, isActive: !u.isActive } : u))
      );
      showToast(item.isActive ? "Hidden from homepage" : "Shown on homepage", "success");
    } catch {
      showToast("Could not update status", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/updates/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete update");
      setUpdates((prev) => prev.filter((u) => u.id !== id));
      showToast("Latest update deleted", "success");
    } catch {
      showToast("Could not delete update", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell title="Homepage Latest Updates">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <form
          onSubmit={handlePublish}
          className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 self-start"
        >
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">Publish Latest Update</h2>
          </div>
          <p className="text-xs text-slate-500">
            Updates published here appear in the scrolling{" "}
            <strong>Latest Updates</strong> strip on the public homepage (separate from
            Parent Portal Notices).
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Update Headline *
            </label>
            <textarea
              rows={3}
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Admissions Open for Session 2026–27 (PG to Class 10)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-400 text-right">{title.length}/200</p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Publish to Homepage</span>
          </button>
        </form>

        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Published Latest Updates ({updates.length})
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : updates.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No custom latest updates published yet. The homepage shows default school
              highlights until you publish one.
            </p>
          ) : (
            <div className="space-y-3">
              {updates.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          u.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {u.isActive ? "VISIBLE" : "HIDDEN"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{u.title}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleToggle(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                      {u.isActive ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Show</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleDelete(u.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
