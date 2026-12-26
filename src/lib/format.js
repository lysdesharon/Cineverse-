export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

export function formatRuntime(minutes) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  return h ? `${h} h ${String(Math.round(minutes % 60)).padStart(2, "0")}` : `${Math.round(minutes)} min`;
}

// Internet Archive renvoie "1:35:20", "5720.12" ou "95 min"
export function parseRuntime(value) {
  const text = String(Array.isArray(value) ? value[0] : value ?? "").trim();
  if (/^\d+(:\d{1,2}){1,2}$/.test(text)) {
    const parts = text.split(":").map(Number);
    return (parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0]) || null;
  }
  const minutes = /^(\d+)\s*min/i.exec(text);
  if (minutes) return Number(minutes[1]);
  return /^\d+(\.\d+)?$/.test(text) ? Math.round(Number(text) / 60) || null : null;
}

export const stripHtml = (value) =>
  String(Array.isArray(value) ? value.join(" ") : value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
