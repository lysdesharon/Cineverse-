import MovieRow from "@/components/MovieRow";
import Notice from "@/components/Notice";
import Sections from "@/components/Sections";
import { safe } from "@/lib/http";
import { listArchive } from "@/services/archive";
import { documentaries, isTmdbConfigured } from "@/services/tmdb";
import { documentaryRows, isYoutubeConfigured } from "@/services/youtube";

export const metadata = { title: "Documentaires" };

export default async function Documentaries() {
  const videos = await safe(documentaryRows());
  const sections = [
    ["Internet Archive · à regarder", () => listArchive("documentaries", { rows: 40 })],
    ...(isTmdbConfigured() ? [["Documentaires populaires (fiches)", documentaries]] : []),
  ];
  return (
    <div className="page">
      <h1 className="text-3xl font-black">Documentaires</h1>
      {!isYoutubeConfigured() && <Notice title="YouTube n'est pas configuré">Ajoutez YOUTUBE_API_KEY dans .env.local pour afficher les chaînes officielles.</Notice>}
      {videos.error && <Notice>{videos.error}</Notice>}
      {videos.data.map((r) => <MovieRow key={r.title} title={r.title} items={r.items} />)}
      <Sections sections={sections} />
    </div>
  );
}
