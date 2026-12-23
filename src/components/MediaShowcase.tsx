"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flag,
  Flame,
  Lightbulb,
  Medal,
  MessageCircle,
  MessageSquare,
  Music,
  Palette,
  Pause,
  Play,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { openEnquiryModal } from "./EnquiryModal";
import { ACTIVITY_CATEGORIES, extractYouTubeId, getYouTubeThumbnail } from "@/lib/gallery-constants";

export interface PublicMediaItem {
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
}

export interface PublicNotice {
  id: string;
  title: string;
  createdAt: string;
}

const DEFAULT_HERO_SLIDES: PublicMediaItem[] = [
  {
    id: "default-campus",
    title: "Jupiter Public School — Hindaun City Campus",
    description:
      "Read • Lead • Succeed — Co-educational English Medium Institution (PG to Class 10) • Est. 2008",
    type: "PHOTO",
    url: "/campus.jpg",
    posterUrl: null,
    category: "Campus Life",
    eventDate: "Session 2026–27",
    studentName: null,
    achievementBadge: null,
    isFeaturedHero: true,
    isPortrait: false,
  },
  {
    id: "default-emblem",
    title: "Admissions Open — Session 2026–27",
    description:
      "Pre-Primary (PG, LKG, UKG) & Classes 1 to 10 • Krishna Nagar, Exchange Chauraha, Hindaun City",
    type: "PHOTO",
    url: "/logo.jpg",
    posterUrl: null,
    category: "Campus Life",
    eventDate: "UDISE 08090218902",
    studentName: null,
    achievementBadge: null,
    isFeaturedHero: true,
    isPortrait: false,
  },
];

const WHATSAPP_URL =
  "https://wa.me/919024155265?text=" +
  encodeURIComponent(
    "Hello Jupiter Public School, I would like to enquire about Admissions for Session 2026–27."
  );

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "Annual Functions": <Sparkles className="h-4 w-4 text-amber-500" />,
  "Sports Activities": <Trophy className="h-4 w-4 text-emerald-600" />,
  "Cultural Programs": <Music className="h-4 w-4 text-pink-600" />,
  "Educational Trips": <Compass className="h-4 w-4 text-sky-600" />,
  "Classroom Activities": <BookOpen className="h-4 w-4 text-blue-600" />,
  "Science Exhibitions": <Lightbulb className="h-4 w-4 text-purple-600" />,
  "Independence Day & Republic Day": <Flag className="h-4 w-4 text-orange-600" />,
  "Festival Celebrations": <Flame className="h-4 w-4 text-red-600" />,
  Competitions: <Medal className="h-4 w-4 text-amber-600" />,
  "Creative Activities": <Palette className="h-4 w-4 text-rose-600" />,
  "Workshops & Seminars": <Users className="h-4 w-4 text-indigo-600" />,
  "Campus Life": <Camera className="h-4 w-4 text-teal-600" />,
};

export function useGalleryData() {
  const [items, setItems] = useState<PublicMediaItem[]>([]);
  const [notices, setNotices] = useState<PublicNotice[]>([]);
  const [autoplaySpeedMs, setAutoplaySpeedMs] = useState(4000);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/gallery")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setNotices(d.notices || []);
        if (d.autoplaySpeedMs) setAutoplaySpeedMs(d.autoplaySpeedMs);
      })
      .finally(() => setLoaded(true));
  }, []);

  return { items, notices, autoplaySpeedMs, loaded };
}

export function HeroMultimediaSlider({
  items,
  autoplaySpeedMs,
}: {
  items: PublicMediaItem[];
  autoplaySpeedMs: number;
}) {
  const heroItems = items.filter((i) => i.isFeaturedHero);
  const slides = heroItems.length > 0 ? heroItems : DEFAULT_HERO_SLIDES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  const safeIndex = activeIndex % slides.length;
  const current = slides[safeIndex];

  useEffect(() => {
    if (!playing || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, autoplaySpeedMs);
    return () => clearInterval(timer);
  }, [playing, slides.length, autoplaySpeedMs]);

  return (
    <section className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] overflow-hidden bg-red-950">
      {slides.map((slide, idx) => {
        const isActive = idx === safeIndex;
        const ytId = slide.type === "YOUTUBE" ? extractYouTubeId(slide.url) : null;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-700 ease-out ${
              isActive ? "opacity-100 scale-100 z-10" : "opacity-0 scale-105 z-0 pointer-events-none"
            }`}
          >
            {slide.type === "VIDEO" ? (
              <video
                src={slide.url}
                poster={slide.posterUrl || "/campus.jpg"}
                autoPlay
                loop
                muted={muted}
                playsInline
                className="h-full w-full object-cover"
              />
            ) : slide.type === "YOUTUBE" && ytId && isActive ? (
              <iframe
                src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=${muted ? 1 : 0}&controls=0&loop=1&playlist=${ytId}`}
                title={slide.title}
                className="h-full w-full pointer-events-none scale-110"
                allow="autoplay; encrypted-media"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={slide.url}
                alt={slide.title}
                fetchPriority={idx === 0 ? "high" : "auto"}
                className={`h-full w-full ${
                  slide.url === "/logo.jpg" ? "object-contain bg-amber-50 p-10" : "object-cover"
                }`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-red-950/90 via-red-950/45 to-slate-900/25" />
          </div>
        );
      })}

      {/* Overlay Content */}
      <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl rounded-2xl border border-amber-300/30 bg-slate-950/45 p-5 sm:p-7 backdrop-blur-md shadow-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-red-950">
              <Sparkles className="h-3 w-3" />
              {current.category}
            </span>
            {current.eventDate && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-amber-100">
                {current.eventDate}
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {current.title}
          </h2>
          {current.description && (
            <p className="mt-2 text-sm sm:text-base text-amber-50/90 leading-relaxed">
              {current.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/admission"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:from-blue-500 hover:to-indigo-500 transition-all"
            >
              <UserPlus className="h-4 w-4" />
              <span>Apply Now</span>
            </Link>

            <button
              type="button"
              onClick={openEnquiryModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:from-orange-400 hover:to-amber-400 transition-all"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Enquire Now</span>
            </button>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:bg-[#1ebe5d] transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 right-4 sm:right-8 z-30 flex items-center gap-2">
        {(current.type === "VIDEO" || current.type === "YOUTUBE") && (
          <button
            type="button"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="rounded-xl bg-slate-950/60 p-2 text-white backdrop-blur hover:bg-slate-900"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause slider" : "Play slider"}
          className="rounded-xl bg-slate-950/60 p-2 text-white backdrop-blur hover:bg-slate-900"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-30 rounded-full bg-slate-950/50 p-2.5 text-white backdrop-blur hover:bg-slate-900 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-30 rounded-full bg-slate-950/50 p-2.5 text-white backdrop-blur hover:bg-slate-900 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === safeIndex ? "w-7 bg-amber-400" : "w-2 bg-white/50 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function LatestUpdatesStrip({ notices }: { notices: PublicNotice[] }) {
  const announcements =
    notices.length > 0
      ? notices.map((n) => n.title)
      : [
          "Admissions Open for Session 2026–27 (PG, LKG, UKG & Classes 1–10)",
          "Jupiter Public School, Hindaun City • Est. 2008 • UDISE 08090218902",
          "Mon–Sat School Hours: 7:00 AM – 5:00 PM • Contact: +91 90241 55265",
        ];

  return (
    <div className="border-y border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 py-2.5 overflow-hidden marquee-container">
      <div className="flex items-center">
        <span className="shrink-0 ml-4 mr-3 rounded-lg bg-red-800 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-xs">
          Latest Updates
        </span>
        <div className="overflow-hidden flex-1">
          <div className="animate-marquee-left items-center gap-10">
            {[...announcements, ...announcements].map((text, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-red-950 whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                {text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContinuousPhotoGallery({
  photos,
  onSelectPhoto,
}: {
  photos: PublicMediaItem[];
  onSelectPhoto: (item: PublicMediaItem) => void;
}) {
  const displayPhotos =
    photos.length >= 4
      ? photos
      : [
          ...photos,
          {
            id: "campus-gallery-1",
            title: "Jupiter Public School Campus",
            description: "Krishna Nagar, Hindaun City, Rajasthan",
            type: "PHOTO" as const,
            url: "/campus.jpg",
            posterUrl: null,
            category: "Campus Life",
            eventDate: "Est. 2008",
            studentName: null,
            achievementBadge: null,
            isFeaturedHero: false,
            isPortrait: false,
          },
          {
            id: "campus-gallery-2",
            title: "Official School Emblem — Read • Lead • Succeed",
            description: "Jupiter Public Secondary School",
            type: "PHOTO" as const,
            url: "/logo.jpg",
            posterUrl: null,
            category: "Campus Life",
            eventDate: "UDISE 08090218902",
            studentName: null,
            achievementBadge: null,
            isFeaturedHero: false,
            isPortrait: false,
          },
        ];

  const row1 = [...displayPhotos, ...displayPhotos, ...displayPhotos];
  const row2 = [...displayPhotos.slice().reverse(), ...displayPhotos.slice().reverse(), ...displayPhotos.slice().reverse()];

  return (
    <section className="py-14 overflow-hidden bg-gradient-to-b from-[#fffdf9] to-amber-50/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-800">
            <Camera className="h-3.5 w-3.5" />
            Glimpses of Campus Life
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Continuous Campus Photo Showcase
          </h2>
        </div>
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-800 px-4 py-2 text-xs font-bold text-white hover:bg-red-900 transition-colors"
        >
          <span>View All Gallery →</span>
        </Link>
      </div>

      <div className="space-y-4 marquee-container">
        {/* Row 1: Right to Left */}
        <div className="overflow-hidden">
          <div className="animate-marquee-left gap-4 px-2">
            {row1.map((item, idx) => (
              <button
                key={`r1-${item.id}-${idx}`}
                type="button"
                onClick={() => onSelectPhoto(item)}
                className="group relative h-44 w-64 sm:h-52 sm:w-80 shrink-0 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm hover:shadow-xl transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.title}
                  loading="lazy"
                  className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                    item.url === "/logo.jpg" ? "object-contain p-4 bg-amber-50" : "object-cover object-top"
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent p-3 text-left">
                  <span className="inline-block rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-red-950">
                    {item.category}
                  </span>
                  <p className="mt-1 text-xs font-bold text-white truncate">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Left to Right */}
        <div className="overflow-hidden">
          <div className="animate-marquee-right gap-4 px-2">
            {row2.map((item, idx) => (
              <button
                key={`r2-${item.id}-${idx}`}
                type="button"
                onClick={() => onSelectPhoto(item)}
                className="group relative h-44 w-64 sm:h-52 sm:w-80 shrink-0 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm hover:shadow-xl transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.title}
                  loading="lazy"
                  className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                    item.url === "/logo.jpg" ? "object-contain p-4 bg-amber-50" : "object-cover object-top"
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent p-3 text-left">
                  <span className="inline-block rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-bold text-red-900">
                    {item.category}
                  </span>
                  <p className="mt-1 text-xs font-bold text-white truncate">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AchievementsSlider({
  achievements,
  onSelectPhoto,
}: {
  achievements: PublicMediaItem[];
  onSelectPhoto: (item: PublicMediaItem) => void;
}) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (achievements.length <= 1) return;
    const t = setInterval(() => {
      setIdx((p) => (p + 1) % achievements.length);
    }, 4500);
    return () => clearInterval(t);
  }, [achievements.length]);

  return (
    <section className="py-14 bg-gradient-to-br from-amber-50 via-yellow-50/70 to-amber-100/60 border-y border-amber-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/30 border border-amber-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-red-950">
              <Trophy className="h-3.5 w-3.5 text-amber-700" />
              Excellence &amp; Honours
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-red-950 sm:text-3xl">
              Our Achievements &amp; Proud Moments
            </h2>
          </div>

          {achievements.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setIdx((p) => (p - 1 + achievements.length) % achievements.length)
                }
                className="rounded-xl border border-amber-300 bg-white p-2 text-red-900 hover:bg-amber-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIdx((p) => (p + 1) % achievements.length)}
                className="rounded-xl border border-amber-300 bg-white p-2 text-red-900 hover:bg-amber-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {achievements.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-white/80 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
              <Award className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Verified Student Achievements &amp; Awards
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-xl mx-auto">
              Approved student toppers, sports medals, competition trophies, and award
              ceremony photographs published by Jupiter Public School appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {achievements.map((item, i) => (
              <div
                key={item.id}
                onClick={() => onSelectPhoto(item)}
                className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm hover:shadow-xl transition-all ${
                  i === idx % achievements.length
                    ? "border-amber-500 ring-2 ring-amber-300/60"
                    : "border-amber-200"
                }`}
              >
                <div className="relative h-48 w-full overflow-hidden rounded-xl bg-amber-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                  {item.achievementBadge && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-red-950 shadow">
                      <Medal className="h-3 w-3" />
                      {item.achievementBadge}
                    </span>
                  )}
                </div>
                <div className="mt-3.5">
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  {item.studentName && (
                    <p className="text-xs font-bold text-red-800 mt-0.5">
                      {item.studentName}
                    </p>
                  )}
                  {item.description && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ActivitiesEventsSection({
  items,
  onSelectPhoto,
}: {
  items: PublicMediaItem[];
  onSelectPhoto: (item: PublicMediaItem) => void;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  const photos = items.filter((i) => i.type === "PHOTO");
  const filtered =
    activeCategory === "ALL"
      ? photos
      : photos.filter((i) => i.category === activeCategory);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            Activities &amp; Events
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Life at Jupiter Public School
          </h2>
        </div>
        <Link
          href="/gallery"
          className="text-xs font-bold text-red-800 hover:underline"
        >
          Explore Full Gallery →
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setActiveCategory("ALL")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
            activeCategory === "ALL"
              ? "bg-red-800 text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-amber-50"
          }`}
        >
          <span>All Categories</span>
        </button>
        {ACTIVITY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
              activeCategory === cat
                ? "bg-red-800 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-amber-50"
            }`}
          >
            {CATEGORY_ICONS[cat]}
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm text-slate-500">
          No photos published under <strong>{activeCategory}</strong> yet. Admins can
          upload photos for any event category from the Admin Media panel.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.slice(0, 8).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPhoto(item)}
              className="group relative h-52 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xs hover:shadow-lg transition-all text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-3.5">
                <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-red-950">
                  {item.category}
                </span>
                <p className="mt-1 text-xs font-bold text-white truncate">{item.title}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function VideoHighlightsSection({
  videos,
  onSelectVideo,
}: {
  videos: PublicMediaItem[];
  onSelectVideo: (item: PublicMediaItem) => void;
}) {
  const sectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) {
          el.querySelectorAll("video").forEach((v) => v.pause());
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-14 bg-slate-900 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/30 border border-red-400/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Play className="h-3.5 w-3.5" />
              Video Highlights &amp; Reels
            </span>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Campus Videos &amp; Event Reels
            </h2>
          </div>
          <Link
            href="/gallery"
            className="text-xs font-bold text-amber-300 hover:underline"
          >
            View All Videos →
          </Link>
        </div>

        {videos.length === 0 ? (
          <div className="rounded-2xl border border-white/15 bg-white/5 p-8 text-center text-sm text-slate-300">
            Campus videos and YouTube Reels published by the school administration will
            appear here with instant popup playback.
          </div>
        ) : (
          <div className="flex gap-5 overflow-x-auto pb-4">
            {videos.map((v) => {
              const poster =
                v.posterUrl ||
                (v.type === "YOUTUBE" ? getYouTubeThumbnail(v.url) : null) ||
                "/campus.jpg";
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVideo(v)}
                  className={`group relative shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-slate-800 shadow-lg hover:border-amber-400 transition-all text-left ${
                    v.isPortrait ? "w-52 h-88" : "w-80 h-52 sm:w-96 sm:h-60"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={poster}
                    alt={v.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-700/90 text-white shadow-xl ring-4 ring-white/30 group-hover:scale-110 transition-transform">
                      <Play className="h-6 w-6 ml-0.5" />
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent p-3.5">
                    <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-red-950">
                      {v.isPortrait ? "REEL" : v.category}
                    </span>
                    <p className="mt-1 text-sm font-bold text-white truncate">{v.title}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function LiveCampusHighlights({ items }: { items: PublicMediaItem[] }) {
  const highlights =
    items.length > 0
      ? items.slice(0, 8)
      : [
          {
            id: "hl-1",
            title: "Admissions Open 2026–27 (PG to Class 10)",
            eventDate: "Session 2026–27",
            category: "Campus Life",
          },
          {
            id: "hl-2",
            title: "Jupiter Public School • Est. 2008 • UDISE 08090218902",
            eventDate: "Hindaun City",
            category: "Campus Life",
          },
        ];

  return (
    <section className="py-10 bg-amber-50/70 border-y border-amber-200 overflow-hidden marquee-container">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-red-800" />
          <h2 className="text-lg font-bold text-slate-900">Live Campus Highlights</h2>
        </div>
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-800 px-4 py-2 text-xs font-bold text-white hover:bg-red-900"
        >
          <span>View All Gallery →</span>
        </Link>
      </div>

      <div className="overflow-hidden">
        <div className="animate-marquee-left gap-4 px-4">
          {[...highlights, ...highlights].map((h, i) => (
            <div
              key={`${h.id}-${i}`}
              className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-white px-4 py-3 shadow-2xs shrink-0"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-red-800 shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 whitespace-nowrap">{h.title}</p>
                <p className="text-[11px] text-slate-500 whitespace-nowrap">
                  {h.category} {h.eventDate ? `• ${h.eventDate}` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MediaModals({
  lightboxPhoto,
  videoItem,
  onClosePhoto,
  onCloseVideo,
}: {
  lightboxPhoto: PublicMediaItem | null;
  videoItem: PublicMediaItem | null;
  onClosePhoto: () => void;
  onCloseVideo: () => void;
}) {
  return (
    <>
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4"
          onClick={onClosePhoto}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl bg-slate-900 border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClosePhoto}
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-950/80 p-2 text-white hover:bg-red-700"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.title}
              className="max-h-[75vh] w-full object-contain bg-black"
            />
            <div className="p-4 text-white">
              <span className="rounded-md bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-red-950">
                {lightboxPhoto.category}
              </span>
              <h3 className="mt-1.5 text-base font-bold">{lightboxPhoto.title}</h3>
              {lightboxPhoto.description && (
                <p className="text-xs text-slate-300 mt-1">{lightboxPhoto.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {videoItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4"
          onClick={onCloseVideo}
        >
          <div
            className={`relative w-full rounded-2xl bg-slate-950 border border-white/15 overflow-hidden shadow-2xl ${
              videoItem.isPortrait ? "max-w-sm" : "max-w-3xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCloseVideo}
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-900/90 p-2 text-white hover:bg-red-700"
              aria-label="Close video player"
            >
              <X className="h-5 w-5" />
            </button>
            {videoItem.type === "YOUTUBE" ? (
              <iframe
                src={`https://www.youtube.com/embed/${extractYouTubeId(videoItem.url)}?autoplay=1`}
                title={videoItem.title}
                className={`w-full ${videoItem.isPortrait ? "h-[540px]" : "aspect-video"}`}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            ) : (
              <video
                src={videoItem.url}
                poster={videoItem.posterUrl || undefined}
                controls
                autoPlay
                className={`w-full bg-black ${videoItem.isPortrait ? "max-h-[75vh]" : "aspect-video"}`}
              />
            )}
            <div className="p-4 text-white">
              <h3 className="text-sm font-bold">{videoItem.title}</h3>
              {videoItem.description && (
                <p className="text-xs text-slate-400 mt-1">{videoItem.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
