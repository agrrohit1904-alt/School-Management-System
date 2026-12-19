"use client";

import React, { useEffect, useState } from "react";
import { ParentShell } from "@/components/ParentShell";
import { CheckCircle2, Clock, Download } from "lucide-react";

interface FeeItem {
  id: string;
  title: string;
  month: string;
  amount: number;
  dueDate: string;
  status: "PENDING" | "PAID" | "OVERDUE";
  receiptNo: string | null;
  student: {
    name: string;
    rollNumber: string;
    class: { displayName: string };
  };
}

export default function ParentFeesPage() {
  const [fees, setFees] = useState<FeeItem[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "PAID">("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/fees")
      .then((r) => r.json())
      .then((d) => setFees(d.fees || []))
      .finally(() => setLoading(false));
  }, []);

  const visible =
    filter === "ALL"
      ? fees
      : filter === "PAID"
        ? fees.filter((f) => f.status === "PAID")
        : fees.filter((f) => f.status !== "PAID");

  return (
    <ParentShell title="Fee Status & PDF Receipts">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-600">
            View your ward&apos;s fee status updated by the school office and download
            official PDF receipts for received fees.
          </p>
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {(["ALL", "PENDING", "PAID"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === tab
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "ALL" ? "All" : tab === "PAID" ? "Received" : "Pending"}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No fee records found.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visible.map((fee) => (
                <div
                  key={fee.id}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-sm font-bold text-slate-900">{fee.title}</h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          fee.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : fee.status === "OVERDUE"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {fee.status === "PAID" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span>{fee.status === "PAID" ? "RECEIVED" : fee.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Student: {fee.student.name} ({fee.student.class.displayName}) • Due:{" "}
                      {new Date(fee.dueDate).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-extrabold text-slate-900">
                      ₹{fee.amount.toLocaleString("en-IN")}
                    </span>

                    {fee.status === "PAID" ? (
                      <a
                        href={`/api/fees/${fee.id}/receipt`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download Receipt ({fee.receiptNo})</span>
                      </a>
                    ) : (
                      <span className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
                        Pending at School Office
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ParentShell>
  );
}
