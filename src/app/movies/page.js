import Sections from "@/components/Sections";
import { listArchive } from "@/services/archive";
import * as tmdb from "@/services/tmdb";

export const metadata = { title: "Films" };

export default function Movies() {
  const sections = [
    ["Classiques · à regarder", () => listArchive("classics", { rows: 40 })],
    ["Action et aventure · à regarder", () => listArchive("action")],
    ["Drames · à regarder", () => listArchive("drama")],
    ["Science-fiction · à regarder", () => listArchive("scifi")],
    ...(tmdb.isTmdbConfigured() ? [["Populaires (fiches)", () => tmdb.popularMovies()], ["Sorties du moment (fiches)", tmdb.recentMovies]] : []),
  ];
  return (
    <div className="page">
      <h1 className="text-3xl font-black">Films</h1>
      <Sections sections={sections} />
    </div>
  );
}
