export const GALLERY_CATEGORIES = [
  "Campus Life",
  "Annual Functions",
  "Sports Activities",
  "Cultural Programs",
  "Educational Trips",
  "Classroom Activities",
  "Science Exhibitions",
  "Independence Day & Republic Day",
  "Festival Celebrations",
  "Competitions",
  "Creative Activities",
  "Workshops & Seminars",
  "Achievements & Proud Moments",
] as const;

export const ACTIVITY_CATEGORIES = [
  "Annual Functions",
  "Sports Activities",
  "Cultural Programs",
  "Educational Trips",
  "Classroom Activities",
  "Science Exhibitions",
  "Independence Day & Republic Day",
  "Festival Celebrations",
  "Competitions",
  "Creative Activities",
  "Workshops & Seminars",
  "Campus Life",
] as const;

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.pathname.includes("/shorts/")) {
      return parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
    }
    if (parsed.pathname.includes("/embed/")) {
      return parsed.pathname.split("/embed/")[1]?.split("/")[0] || null;
    }
    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

export function getYouTubeThumbnail(url: string): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}
