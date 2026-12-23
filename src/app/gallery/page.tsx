"use client";

import React, { useState } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { QuickConnectBar } from "@/components/QuickConnectBar";
import { EnquiryModal } from "@/components/EnquiryModal";
import {
  MediaModals,
  PublicMediaItem,
  useGalleryData,
} from "@/components/MediaShowcase";
import { GALLERY_CATEGORIES, getYouTubeThumbnail } from "@/lib/gallery-constants";
import { Camera, Film, Images, Play } from "lucide-react";

export default function FullGalleryPage() {
  const { items, loaded } = useGalleryData();
  const [typeFilter, setTypeFilter] = useState<"ALL" | "PHOTO" | "VIDEO">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [lightboxPhoto, setLightboxPhoto] = useState<PublicMediaItem | null>(null);
  const [videoItem, setVideoItem] = useState<PublicMediaItem | null>(null);

  const visibleItems = items.filter((item) => {
    const matchesType =
      typeFilter === "ALL" ||
      (typeFilter === "PHOTO" && item.type === "PHOTO") ||
      (typeFilter === "VIDEO" && (item.type === "VIDEO" || item.type === "YOUTUBE"));
    const matchesCat = categoryFilter === "ALL" || item.category === categoryFilter;
    return matchesType && matchesCat;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf9] pb-16 md:pb-0">
      <PublicNavbar />
      <QuickConnectBar />
      <EnquiryModal />

      <main className="mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8 flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
              <Images className="h-3.5 w-3.5" />
              Jupiter Public School Gallery
            </span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              Photos, Videos &amp; Achievements
            </h1>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-white border border-amber-200 p-1 shadow-2xs">
            {[
              { id: "ALL", label: "All Media" },
              { id: "PHOTO", label: "Photos", icon: <Camera className="h-3.5 w-3.5" /> },
              { id: "VIDEO", label: "Videos", icon: <Film className="h-3.5 w-3.5" /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTypeFilter(t.id as "ALL" | "PHOTO" | "VIDEO")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  typeFilter === t.id
                    ? "bg-red-800 text-white"
                    : "text-slate-600 hover:bg-amber-50"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter("ALL")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
              categoryFilter === "ALL"
                ? "bg-amber-400 text-red-950"
                : "border border-slate-200 bg-white text-slate-700"
            }`}
          >
            All Categories
          </button>
          {GALLERY_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategoryFilter(c)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                categoryFilter === c
                  ? "bg-amber-400 text-red-950"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-amber-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {!loaded ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-56 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-12 text-center text-sm text-slate-500">
            No media items match this filter yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleItems.map((item) => {
              const isVideo = item.type === "VIDEO" || item.type === "YOUTUBE";
              const thumb = isVideo
                ? item.posterUrl ||
                  (item.type === "YOUTUBE" ? getYouTubeThumbnail(item.url) : null) ||
                  "/campus.jpg"
                : item.url;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    isVideo ? setVideoItem(item) : setLightboxPhoto(item)
                  }
                  className="group relative h-60 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xs hover:shadow-xl transition-all text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  {isVideo && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-700/90 text-white shadow-lg ring-4 ring-white/30">
                        <Play className="h-5 w-5 ml-0.5" />
                      </span>
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-3.5">
                    <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-red-950">
                      {item.category}
                    </span>
                    <p className="mt-1 text-xs font-bold text-white truncate">{item.title}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      <MediaModals
        lightboxPhoto={lightboxPhoto}
        videoItem={videoItem}
        onClosePhoto={() => setLightboxPhoto(null)}
        onCloseVideo={() => setVideoItem(null)}
      />
    </div>
  );
}
