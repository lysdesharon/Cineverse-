import { ApiError, getJson } from "@/lib/http";

const BASE = "https://api.themoviedb.org/3";
const IMAGE = "https://image.tmdb.org/t/p";
const AFRICAN_COUNTRIES = "CG|CD|SN|CI|CM|NG|ZA|ML|BF|GA|MA|DZ|TN|EG|KE|GH|ET|RW|AO|NE|TD|MR";

export const isTmdbConfigured = () => Boolean(process.env.TMDB_ACCESS_TOKEN || process.env.TMDB_API_KEY);

async function tmdb(path, params = {}) {
  if (!isTmdbConfigured()) throw new ApiError("TMDB n'est pas configuré.");
  const token = process.env.TMDB_ACCESS_TOKEN;
  const query = new URLSearchParams({ language: "fr-FR", include_adult: "false", ...params });
  if (!token) query.set("api_key", process.env.TMDB_API_KEY);
  return getJson(`${BASE}${path}?${query}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    source: "TMDB",
  });
}

const image = (path, size) => (path ? `${IMAGE}/${size}${path}` : null);
const year = (date) => Number(String(date ?? "").slice(0, 4)) || null;

function toItem(raw, kind = "movie") {
  return {
    id: `tmdb-${raw.id}`,
    title: raw.title ?? raw.name ?? "Sans titre",
    originalTitle: raw.original_title ?? raw.original_name ?? null,
    year: year(raw.release_date ?? raw.first_air_date),
    overview: raw.overview ?? "",
    poster: image(raw.poster_path, "w342"),
    backdrop: image(raw.backdrop_path, "w1280"),
    rating: raw.vote_count ? Math.round(raw.vote_average * 10) / 10 : null,
    genreIds: raw.genre_ids ?? [],
    kind,
    source: "TMDB",
  };
}

const list = async (path, params, kind) =>
  ((await tmdb(path, params))?.results ?? []).filter((raw) => raw.id).map((raw) => toItem(raw, kind));

const discover = (params) => list("/discover/movie", { sort_by: "popularity.desc", "vote_count.gte": "20", ...params });

export const popularMovies = (page = 1) => list("/movie/popular", { page: String(page) });
export const recentMovies = () => list("/movie/now_playing", {});
export const moviesByGenre = (genre, page = 1) => discover({ with_genres: String(genre), page: String(page) });
export const africanMovies = () => discover({ with_origin_country: AFRICAN_COUNTRIES, "vote_count.gte": "5" });
export const popularSeries = () => list("/tv/popular", {}, "tv");
export const topSeries = () => list("/tv/top_rated", {}, "tv");
export const documentaries = () => discover({ with_genres: "99" });
export const movieGenres = async () => (await tmdb("/genre/movie/list")).genres ?? [];

export async function searchTmdb(query) {
  const json = await tmdb("/search/multi", { query });
  return (json.results ?? [])
    .filter((raw) => raw.media_type === "movie" || raw.media_type === "tv")
    .map((raw) => toItem(raw, raw.media_type));
}

const trailerOf = (videos) =>
  (videos?.results ?? []).find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official)?.key ?? null;

const castOf = (credits) =>
  (credits?.cast ?? []).slice(0, 10).map((p) => ({ name: p.name, role: p.character }));

async function details(path) {
  // La bande-annonce est souvent référencée en anglais seulement
  return tmdb(path, { append_to_response: "credits,videos", include_video_language: "fr,en,null" });
}

export async function getMovie(id) {
  const raw = await details(`/movie/${id}`);
  return {
    ...toItem(raw),
    runtime: raw.runtime || null,
    genres: (raw.genres ?? []).map((g) => g.name),
    cast: castOf(raw.credits),
    director: raw.credits?.crew?.find((p) => p.job === "Director")?.name ?? null,
    companies: (raw.production_companies ?? []).map((c) => c.name),
    trailer: trailerOf(raw.videos),
  };
}

export async function getSeries(id) {
  const raw = await details(`/tv/${id}`);
  return {
    ...toItem(raw, "tv"),
    genres: (raw.genres ?? []).map((g) => g.name),
    cast: castOf(raw.credits),
    trailer: trailerOf(raw.videos),
    seasons: (raw.seasons ?? []).filter((s) => s.season_number > 0),
  };
}

export async function getSeason(id, season) {
  const raw = await tmdb(`/tv/${id}/season/${season}`);
  return (raw.episodes ?? []).map((e) => ({
    number: e.episode_number,
    title: e.name,
    overview: e.overview,
    still: image(e.still_path, "w300"),
  }));
}
