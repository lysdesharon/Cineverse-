"use client";
import { useLibrary } from "@/hooks/useLibrary";
import { removeEntry } from "@/store/library";
import LoadingSpinner from "./LoadingSpinner";
import MovieCard from "./MovieCard";
import Notice from "./Notice";

export default function MyList() {
  const { entries, loading, error } = useLibrary("favorites");
  return (
    <div className="page">
      <h1 className="mb-4 text-3xl font-black">Ma liste</h1>
      {loading && <LoadingSpinner />}
      {error && <Notice>{error}</Notice>}
      {!loading && !error && !entries.length && <Notice title="Votre liste est vide">Ajoutez des films avec « Ajouter à ma liste ».</Notice>}
      <div className="grid-cards">
        {entries.map((item) => (
          <div key={item.id}>
            <MovieCard item={item} />
            <button type="button" className="btn-secondary mt-2 w-full" onClick={() => removeEntry("favorites", item.id)}>Retirer</button>
          </div>
        ))}
      </div>
    </div>
  );
}
