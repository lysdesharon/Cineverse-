import HeroBanner from "@/components/HeroBanner";
import LibraryRows from "@/components/LibraryRows";
import Notice from "@/components/Notice";
import Sections from "@/components/Sections";
import { safe } from "@/lib/http";
import { featuredTitle } from "@/services/catalog";
import { listArchive } from "@/services/archive";
import * as tmdb from "@/services/tmdb";

export default async function Home() {
  const featured = await safe(featuredTitle(), null);
  const configured = tmdb.isTmdbConfigured();
  const sections = [
    ...(configured ? [["Films populaires", () => tmdb.popularMovies()], ["Sorties du moment (fiches)", tmdb.recentMovies]] : []),
    ["Films récemment ajoutés · à regarder", () => listArchive("all", { sort: "publicdate desc" })],
    ["Classiques du cinéma · à regarder", () => listArchive("classics")],
    ["Films d'action", () => (configured ? tmdb.moviesByGenre(28) : listArchive("action"))],
    ["Films dramatiques", () => (configured ? tmdb.moviesByGenre(18) : listArchive("drama"))],
    ["Films de science-fiction", () => (configured ? tmdb.moviesByGenre(878) : listArchive("scifi"))],
    ["Films africains", () => (configured ? tmdb.africanMovies() : listArchive("african"))],
    ["Documentaires · à regarder", () => listArchive("documentaries")],
  ];
  return (
    <>
      {featured.data ? <HeroBanner item={featured.data} /> : (
        <div className="page"><Notice title="Aucun film mis en avant">{featured.error ?? "Aucune source vérifiée trouvée."}</Notice></div>
      )}
      <div className="mx-auto max-w-[1600px] px-4 md:px-10">
        <LibraryRows />
        <Sections sections={sections} />
      </div>
    </>
  );
}
