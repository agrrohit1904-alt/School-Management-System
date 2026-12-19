"use client";

import React, { useEffect, useState } from "react";
import { ParentShell } from "@/components/ParentShell";
import { Bell, Search } from "lucide-react";

interface NoticeItem {
  id: string;
  title: string;
  body: string;
  audience: string;
  createdAt: string;
  createdBy: { name: string };
}

export default function ParentNoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notices")
      .then((r) => r.json())
      .then((d) => setNotices(d.notices || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.body.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ParentShell title="School Circulars & Notices">
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notices by title or keyword..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No notices match your search.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-200 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Bell className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900">{n.title}</h2>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                  {n.audience}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">{n.body}</p>
              <p className="mt-3 text-xs text-slate-400">
                Published by {n.createdBy.name} on{" "}
                {new Date(n.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          ))
        )}
      </div>
    </ParentShell>
  );
}
