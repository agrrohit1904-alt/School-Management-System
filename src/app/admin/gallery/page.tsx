"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";
import { GALLERY_CATEGORIES, getYouTubeThumbnail } from "@/lib/gallery-constants";
import { resizeImageToDataUrl } from "@/lib/image-resize";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Loader2,
  Save,
  Star,
  Trash2,
  Upload,
  Video,
} from "lucide-react";

interface MediaRow {
  id: string;
  title: string;
  description: string | null;
  type: "PHOTO" | "VIDEO" | "YOUTUBE";
  url: string;
  posterUrl: string | null;
  category: string;
  eventDate: string | null;
  studentName: string | null;
  achievementBadge: string | null;
  isFeaturedHero: boolean;
  isPortrait: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export default function AdminGalleryPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoplaySpeedMs, setAutoplaySpeedMs] = useState(4000);
  const [savingSpeed, setSavingSpeed] = useState(false);

  const [mode, setMode] = useState<"PHOTO" | "YOUTUBE" | "VIDEO">("PHOTO");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("Campus Life");
  const [eventDate, setEventDate] = useState("");
  const [studentName, setStudentName] = useState("");
  const [achievementBadge, setAchievementBadge] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [posterUrlInput, setPosterUrlInput] = useState("");
  const [isFeaturedHero, setIsFeaturedHero] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  async function loadGallery() {
    const res = await fetch("/api/admin/gallery");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
      setAutoplaySpeedMs(data.autoplaySpeedMs || 4000);
    }
  }

  useEffect(() => {
    fetch("/api/admin/gallery")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setAutoplaySpeedMs(d.autoplaySpeedMs || 4000);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSaveSpeed() {
    setSavingSpeed(true);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoplaySpeedMs }),
      });
      if (!res.ok) throw new Error("Failed to save autoplay speed");
      showToast(`Slider speed updated to ${(autoplaySpeedMs / 1000).toFixed(1)}s`, "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setSavingSpeed(false);
    }
  }

  async function handleUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    try {
      if (mode === "PHOTO") {
        if (selectedFiles.length === 0) {
          throw new Error("Please select one or more photos to upload");
        }
        const payloadItems = [];
        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          const dataUrl = await resizeImageToDataUrl(file, 1200);
          const itemTitle =
            selectedFiles.length === 1 && title.trim()
              ? title.trim()
              : title.trim()
                ? `${title.trim()} (${i + 1})`
                : file.name.replace(/\.[^.]+$/, "");

          payloadItems.push({
            title: itemTitle,
            description,
            type: "PHOTO",
            url: dataUrl,
            category,
            eventDate,
            studentName,
            achievementBadge,
            isFeaturedHero,
            isPortrait,
            sortOrder: items.length + i,
          });
        }

        const res = await fetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: payloadItems }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to upload photos");
        showToast(`Uploaded ${data.items.length} photo(s) to gallery!`, "success");
      } else {
        if (!urlInput.trim()) throw new Error("Please enter a valid video or YouTube URL");
        const autoPoster =
          mode === "YOUTUBE" ? getYouTubeThumbnail(urlInput.trim()) || undefined : undefined;

        const res = await fetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim() || "Campus Video",
            description,
            type: mode,
            url: urlInput.trim(),
            posterUrl: posterUrlInput.trim() || autoPoster,
            category,
            eventDate,
            studentName,
            achievementBadge,
            isFeaturedHero,
            isPortrait,
            sortOrder: items.length,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add video");
        showToast("Video added to gallery!", "success");
      }

      setTitle("");
      setDescription("");
      setUrlInput("");
      setPosterUrlInput("");
      setStudentName("");
      setAchievementBadge("");
      setSelectedFiles([]);
      await loadGallery();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  }

  async function handlePatch(id: string, patch: Record<string, unknown>) {
    const res = await fetch(`/api/admin/gallery/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadGallery();
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Media item deleted", "info");
      await loadGallery();
    }
  }

  return (
    <AdminShell title="Media, Gallery & Slider Management">
      <div className="space-y-6">
        {/* Slider Autoplay Speed */}
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Hero Slider Autoplay Speed
            </h2>
            <p className="text-xs text-slate-500">
              Adjust how fast the homepage hero slider advances ({(autoplaySpeedMs / 1000).toFixed(1)} seconds).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={2500}
              max={8000}
              step={500}
              value={autoplaySpeedMs}
              onChange={(e) => setAutoplaySpeedMs(Number(e.target.value))}
              className="w-36 accent-red-700"
            />
            <span className="font-mono text-xs font-bold text-red-900 w-10">
              {(autoplaySpeedMs / 1000).toFixed(1)}s
            </span>
            <button
              onClick={handleSaveSpeed}
              disabled={savingSpeed}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-900 disabled:opacity-50"
            >
              {savingSpeed ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Upload / Add Media Form */}
        <form
          onSubmit={handleUploadSubmit}
          className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Publish Photos, Videos &amp; Achievements
            </h2>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
              {[
                { id: "PHOTO", label: "Upload Photos", icon: <ImagePlus className="h-3.5 w-3.5" /> },
                { id: "YOUTUBE", label: "YouTube Link", icon: <Video className="h-3.5 w-3.5" /> },
                { id: "VIDEO", label: "Video URL (MP4)", icon: <Film className="h-3.5 w-3.5" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMode(t.id as "PHOTO" | "YOUTUBE" | "VIDEO")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    mode === t.id ? "bg-white text-red-800 shadow-xs" : "text-slate-600"
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Title / Event Name *
              </label>
              <input
                type="text"
                required={mode !== "PHOTO" || selectedFiles.length <= 1}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Annual Sports Day 2026"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Event Date (Optional)
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {mode === "PHOTO" ? (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Select Photos (Multiple Supported) *
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                className="w-full rounded-xl border border-dashed border-amber-400 bg-amber-50/40 px-4 py-3 text-xs font-semibold text-slate-700"
              />
              {selectedFiles.length > 0 && (
                <p className="mt-1 text-xs text-emerald-700 font-semibold">
                  {selectedFiles.length} file(s) selected
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {mode === "YOUTUBE" ? "YouTube Video / Shorts URL *" : "MP4 Video URL *"}
                </label>
                <input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={
                    mode === "YOUTUBE"
                      ? "https://www.youtube.com/watch?v=..."
                      : "https://example.com/video.mp4"
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Poster Thumbnail URL (Optional)
                </label>
                <input
                  type="url"
                  value={posterUrlInput}
                  onChange={(e) => setPosterUrlInput(e.target.value)}
                  placeholder="Auto-detected for YouTube"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Student Name (If Achievement)
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Award / Medal Badge
              </label>
              <input
                type="text"
                value={achievementBadge}
                onChange={(e) => setAchievementBadge(e.target.value)}
                placeholder="e.g. Gold Medal • 1st Place"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Description / Caption
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short event caption"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeaturedHero}
                  onChange={(e) => setIsFeaturedHero(e.target.checked)}
                />
                <span>Feature in Homepage Hero Slider</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPortrait}
                  onChange={(e) => setIsPortrait(e.target.checked)}
                />
                <span>Vertical / Reel Format (9:16)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-700 px-5 py-2.5 text-xs font-bold text-white hover:from-red-900 hover:to-red-800 disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              <span>{uploading ? "Publishing..." : "Publish to Gallery"}</span>
            </button>
          </div>
        </form>

        {/* Existing Media Items */}
        <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Published Media Library ({items.length})
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              No custom media uploaded yet. The homepage currently displays your official
              school campus photo and emblem. Upload photos or YouTube links above to
              populate the gallery!
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => {
                const thumb =
                  item.type === "PHOTO"
                    ? item.url
                    : item.posterUrl || getYouTubeThumbnail(item.url) || "/campus.jpg";
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${
                      item.isVisible
                        ? "border-slate-200 bg-white"
                        : "border-slate-200 bg-slate-100 opacity-70"
                    }`}
                  >
                    <div>
                      <div className="relative h-40 w-full overflow-hidden rounded-xl bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumb}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-2 left-2 flex gap-1">
                          <span className="rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-bold text-white">
                            {item.type}
                          </span>
                          {item.isFeaturedHero && (
                            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-red-950">
                              HERO
                            </span>
                          )}
                        </div>
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-slate-900 truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-red-800 font-semibold">{item.category}</p>
                      {item.description && (
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            handlePatch(item.id, { isFeaturedHero: !item.isFeaturedHero })
                          }
                          title="Toggle Featured in Hero Slider"
                          className={`rounded-lg p-1.5 text-xs ${
                            item.isFeaturedHero
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handlePatch(item.id, { isVisible: !item.isVisible })}
                          title={item.isVisible ? "Hide from website" : "Show on website"}
                          className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
                        >
                          {item.isVisible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            handlePatch(item.id, { sortOrder: Math.max(0, item.sortOrder - 1) })
                          }
                          title="Move earlier"
                          className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            handlePatch(item.id, { sortOrder: item.sortOrder + 1 })
                          }
                          title="Move later"
                          className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                        title="Delete media"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
