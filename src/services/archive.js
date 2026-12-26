import { getJson } from "@/lib/http";
import { parseRuntime, stripHtml } from "@/lib/format";
import { checkLicense, isMajorStudioRelease } from "@/lib/rights";
import { isSameWork, normalizeTitle } from "@/lib/match";

const BASE = "https://archive.org";
const SOURCE = "Internet Archive";
const LICENSED = 'mediatype:movies AND licenseurl:*creativecommons.org* AND NOT access-restricted-item:true';

export const COLLECTIONS = {
  classics: "collection:feature_films AND year:[1900 TO 1969]",
  action: "collection:feature_films AND subject:(action OR adventure)",
  drama: "collection:feature_films AND subject:drama",
  scifi: 'collection:feature_films AND subject:("science fiction" OR "sci-fi")',
  african: "subject:(africa OR african OR afrique)",
  documentaries: "subject:(documentary OR documentaire)",
  all: "collection:feature_films",
};

const first = (value) => [value].flat()[0];
const yearOf = (doc) => Number(/\d{4}/.exec(String(first(doc.year) ?? first(doc.date) ?? ""))?.[0]) || null;

function toItem(doc) {
  const year = yearOf(doc);
  return {
    id: `ia-${doc.identifier}`,
    identifier: doc.identifier,
    title: String(first(doc.title) ?? doc.identifier),
    year,
    creator: first(doc.creator) ?? null,
    runtime: parseRuntime(doc.runtime),
    overview: stripHtml(doc.description).slice(0, 700),
    poster: `${BASE}/services/img/${encodeURIComponent(doc.identifier)}`,
    backdrop: null,
    kind: "movie",
    source: SOURCE,
    license: checkLicense(doc, year),
  };
}

async function advancedSearch(query, { rows = 24, page = 1, sort = "downloads desc" } = {}) {
  const params = new URLSearchParams({ q: query, rows: String(rows), page: String(page), output: "json" });
  for (const field of ["identifier", "title", "year", "date", "creator", "runtime", "description", "licenseurl"]) {
    params.append("fl[]", field);
  }
  params.append("sort[]", sort);
  const json = await getJson(`${BASE}/advancedsearch.php?${params}`, { source: SOURCE });
  return (json?.response?.docs ?? []).filter((doc) => doc.identifier).map(toItem).filter((item) => item.license.allowed);
}

export const listArchive = (collection, options) =>
  advancedSearch(`(${COLLECTIONS[collection] ?? COLLECTIONS.all}) AND ${LICENSED}`, options);

const cleanQuery = (text) => String(text).replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\b(AND|OR|NOT)\b/g, " ").trim();

export function searchArchive(text, options) {
  const query = cleanQuery(text);
  if (!query) return Promise.resolve([]);
  return advancedSearch(`(title:(${query}) OR subject:(${query})) AND ${LICENSED}`, options);
}

// Ordre de préférence : MP4 H.264 (tous navigateurs), puis WebM
export function playableFiles(identifier, files = []) {
  const rank = (file) => {
    const name = String(file.name).toLowerCase();
    const format = String(file.format ?? "").toLowerCase();
    if (name.endsWith(".mp4") && format.includes("h.264")) return 1;
    if (name.endsWith(".mp4") && format.includes("mpeg4")) return 2;
    if (name.endsWith(".webm")) return 3;
    return 0;
  };
  return files
    .filter((file) => file.name && String(file.private) !== "true" && rank(file) > 0)
    .sort((a, b) => rank(a) - rank(b) || Number(b.height ?? 0) - Number(a.height ?? 0))
    .slice(0, 4)
    .map((file) => ({
      type: "file",
      url: `${BASE}/download/${encodeURIComponent(identifier)}/${file.name.split("/").map(encodeURIComponent).join("/")}`,
      mime: file.name.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4",
      label: [file.format, file.height ? `${file.height}p` : null].filter(Boolean).join(" · "),
      runtime: parseRuntime(file.length),
    }));
}

export async function getArchiveItem(identifier) {
  const json = await getJson(`${BASE}/metadata/${encodeURIComponent(identifier)}`, { source: SOURCE });
  const metadata = json?.metadata;
  if (!metadata || metadata.mediatype !== "movies") return null;
  const item = toItem({ ...metadata, identifier });
  const restricted = json.is_dark || String(metadata["access-restricted-item"]) === "true";
  if (restricted) item.license = { allowed: false, reason: "Accès restreint par Internet Archive." };
  const files = item.license.allowed ? playableFiles(identifier, json.files) : [];
  item.runtime ??= files[0]?.runtime ?? null;
  item.sources = files.map((file) => ({
    ...file,
    provider: SOURCE,
    license: item.license,
    page: `${BASE}/details/${encodeURIComponent(identifier)}`,
  }));
  return item;
}

export async function findSourcesFor(movie) {
  if (!movie.year || isMajorStudioRelease(movie)) return [];
  const titles = [...new Set([movie.originalTitle, movie.title].filter(Boolean).map(cleanQuery).filter(Boolean))];
  if (!titles.length) return [];
  const clause = titles.map((title) => `title:("${title}")`).join(" OR ");
  const candidates = await advancedSearch(`(${clause}) AND ${LICENSED}`, { rows: 20 });
  const matches = candidates
    .filter((candidate) => isSameWork(movie, candidate) && normalizeTitle(candidate.title))
    .slice(0, 3);
  const items = await Promise.all(matches.map((match) => getArchiveItem(match.identifier).catch(() => null)));
  return items.filter((item) => item && isSameWork(movie, item)).flatMap((item) => item.sources.slice(0, 1));
}
