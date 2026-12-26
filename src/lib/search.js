import { safe } from "@/lib/http";
import { searchArchive } from "@/services/archive";
import { isTmdbConfigured, moviesByGenre, searchTmdb } from "@/services/tmdb";
import { findGenre } from "@/lib/genres";

const DOCUMENTARY_GENRE = 99;

export async function globalSearch(query) {
  // Un nom de genre (« Horreur ») cherche par genre plutôt que par titre
  const genre = findGenre(query);
  const metadata = () => (genre ? moviesByGenre(genre.tmdb) : searchTmdb(query));
  const [catalog, videos] = await Promise.all([
    isTmdbConfigured() ? safe(metadata()) : { data: [], error: null },
    safe(searchArchive(genre?.subject ?? query)),
  ]);
  const isDoc = (item) => item.genreIds?.includes(DOCUMENTARY_GENRE);
  return {
    playable: videos.data,
    movies: catalog.data.filter((i) => i.kind === "movie" && !isDoc(i)),
    series: catalog.data.filter((i) => i.kind === "tv" && !isDoc(i)),
    documentaries: catalog.data.filter(isDoc),
    errors: [catalog.error, videos.error].filter(Boolean),
  };
}
