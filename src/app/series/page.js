import Sections from "@/components/Sections";
import TmdbHint from "@/components/TmdbHint";
import { isTmdbConfigured, popularSeries, topSeries } from "@/services/tmdb";

export const metadata = { title: "Séries" };

export default function Series() {
  return (
    <div className="page">
      <h1 className="text-3xl font-black">Séries</h1>
      <p className="mt-1 text-sm text-muted">Fiches, saisons et bandes-annonces officielles.</p>
      {isTmdbConfigured() ? <Sections sections={[["Séries populaires", popularSeries], ["Les mieux notées", topSeries]]} /> : <TmdbHint />}
    </div>
  );
}
