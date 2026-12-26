// Point d'entrée unique : assemble les métadonnées et les sources réellement lisibles
import { safe } from "@/lib/http";
import { parseId } from "@/lib/ids";
import * as tmdb from "./tmdb";
import * as archive from "./archive";
import { getVideo } from "./youtube";

export async function getTitle(id) {
  const parsed = parseId(id);
  if (!parsed) return null;

  if (parsed.provider === "tmdb") {
    const movie = await tmdb.getMovie(parsed.key);
    const found = await safe(archive.findSourcesFor(movie));
    return { ...movie, sources: found.data, sourceError: found.error };
  }
  if (parsed.provider === "ia") return archive.getArchiveItem(parsed.key);

  const video = await getVideo(parsed.key);
  if (!video) return null;
  const source = { type: "youtube", videoId: video.videoId, provider: "YouTube", label: video.creator };
  return { ...video, sources: [source] };
}

// Le premier film populaire ayant une source vérifiée est mis en avant
export async function featuredTitle() {
  const classics = await archive.listArchive("classics", { rows: 8 });
  for (const candidate of classics.slice(0, 4)) {
    const item = await archive.getArchiveItem(candidate.identifier).catch(() => null);
    if (item?.sources.length) {
      return tmdb.isTmdbConfigured() ? enrich(item) : item;
    }
  }
  return classics[0] ?? null;
}

// Ajoute l'image de couverture et les genres TMDB si l'œuvre est identifiée avec certitude
async function enrich(item) {
  const results = await safe(tmdb.searchTmdb(item.title));
  const match = results.data.find(
    (r) => r.kind === "movie" && r.title.toLowerCase() === item.title.toLowerCase() && r.year === item.year
  );
  if (!match?.backdrop) return item;
  const genres = await safe(tmdb.movieGenres());
  return {
    ...item,
    backdrop: match.backdrop,
    overview: match.overview || item.overview,
    genres: genres.data.filter((g) => match.genreIds.includes(g.id)).map((g) => g.name),
  };
}
