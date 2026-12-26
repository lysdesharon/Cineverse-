import Link from "next/link";
import MovieCard from "@/components/MovieCard";
import Notice from "@/components/Notice";
import SearchBar from "@/components/SearchBar";
import { GENRES } from "@/lib/genres";
import { globalSearch } from "@/lib/search";

export const metadata = { title: "Recherche" };
const GROUPS = [["playable", "Disponibles à la lecture"], ["movies", "Films"], ["series", "Séries"], ["documentaries", "Documentaires"]];

export default async function Search({ searchParams }) {
  const query = String((await searchParams).q ?? "").trim().slice(0, 80);
  const results = query.length >= 2 ? await globalSearch(query) : null;
  const count = results ? GROUPS.reduce((n, [key]) => n + results[key].length, 0) : 0;

  return (
    <div className="page">
      <h1 className="mb-3 text-3xl font-black">Recherche</h1>
      <SearchBar key={query} initialValue={query} />
      <nav className="row mt-3" aria-label="Genres">
        {GENRES.map((g) => <Link key={g.label} href={`/search?q=${encodeURIComponent(g.label)}`} className="btn-secondary shrink-0">{g.label}</Link>)}
      </nav>
      {results?.errors.map((e) => <Notice key={e}>{e}</Notice>)}
      {results && !count && !results.errors.length && <Notice title="Aucun résultat">Essayez un autre titre ou un autre genre.</Notice>}
      {results && GROUPS.map(([key, label]) => results[key].length > 0 && (
        <section key={key} className="mt-8">
          <h2 className="mb-3 text-lg font-bold">{label}</h2>
          <div className="grid-cards">{results[key].map((item) => <MovieCard key={item.id} item={item} />)}</div>
        </section>
      ))}
    </div>
  );
}
