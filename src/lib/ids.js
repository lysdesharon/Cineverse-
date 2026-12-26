// Identifiants internes : "tmdb-<n>", "ia-<identifiant>", "yt-<videoId>"
const PATTERNS = {
  tmdb: /^\d{1,10}$/,
  ia: /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/,
  yt: /^[A-Za-z0-9_-]{11}$/,
};

export function parseId(id) {
  const match = /^(tmdb|ia|yt)-(.+)$/.exec(String(id ?? ""));
  if (!match || !PATTERNS[match[1]].test(match[2])) return null;
  return { provider: match[1], key: match[2] };
}
