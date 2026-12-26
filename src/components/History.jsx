"use client";
import Link from "next/link";
import { useLibrary } from "@/hooks/useLibrary";
import { formatTime } from "@/lib/format";
import { clearStore, removeEntry, resumePosition } from "@/store/library";
import LoadingSpinner from "./LoadingSpinner";
import MovieCard from "./MovieCard";
import MovieRow from "./MovieRow";
import Notice from "./Notice";

export default function History() {
  const { entries, loading, error } = useLibrary("history");
  const recent = useLibrary("recent");
  const clearAll = async () => {
    if (!window.confirm("Effacer tout l'historique ?")) return;
    await Promise.all([clearStore("history"), clearStore("recent")]);
  };
  return (
    <div className="page">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">Historique</h1>
        {(entries.length > 0 || recent.entries.length > 0) && <button type="button" className="btn-secondary" onClick={clearAll}>Tout effacer</button>}
      </div>
      {loading && <LoadingSpinner />}
      {error && <Notice>{error}</Notice>}
      {!loading && !error && !entries.length && <Notice title="Aucune lecture">Les vidéos regardées apparaîtront ici.</Notice>}
      <div className="grid-cards">
        {entries.map((entry) => (
          <div key={entry.id} className="flex flex-col">
            <MovieCard item={entry} progress={entry.position / entry.duration} />
            <Link href={`/watch/${entry.id}`} className="btn-primary mt-2">
              {resumePosition(entry) ? `Reprendre à ${formatTime(entry.position)}` : "Revoir"}
            </Link>
            <button type="button" className="btn-secondary mt-2" onClick={() => removeEntry("history", entry.id)}>Supprimer</button>
          </div>
        ))}
      </div>
      <MovieRow title="Consultés récemment" items={recent.entries} />
    </div>
  );
}
