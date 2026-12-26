import Link from "next/link";
import { notFound } from "next/navigation";
import FavoriteButton from "@/components/FavoriteButton";
import Notice from "@/components/Notice";
import TitleHeader from "@/components/TitleHeader";
import TrackView from "@/components/TrackView";
import { formatRuntime } from "@/lib/format";
import { safe } from "@/lib/http";
import { getTitle } from "@/services/catalog";

export default async function MovieDetails({ params }) {
  const { id } = await params;
  const { data: movie, error } = await safe(getTitle(id), null);
  if (error) return <div className="page"><Notice title="Fiche indisponible">{error}</Notice></div>;
  if (!movie) notFound();

  const playable = movie.sources.length > 0;
  const item = { id: movie.id, title: movie.title, year: movie.year, poster: movie.poster, kind: movie.kind, source: movie.source, wide: movie.wide };
  const facts = [movie.year, formatRuntime(movie.runtime), movie.genres?.join(", "), movie.rating && `★ ${movie.rating}/10`, `Fiche : ${movie.source}`];

  return (
    <TitleHeader
      title={movie}
      facts={facts}
      actions={<>
        {playable ? <Link href={`/watch/${movie.id}`} className="btn-primary">▶ Regarder</Link> : <button type="button" className="btn-primary" disabled>▶ Regarder</button>}
        <FavoriteButton item={item} />
      </>}
    >
      <TrackView item={item} />
      <section className="mt-8">
        <h2 className="mb-2 font-bold">Disponibilité de lecture</h2>
        {playable ? (
          <ul className="space-y-2">
            {movie.sources.map((s, i) => (
              <li key={i} className="rounded-lg border border-line bg-surface p-3 text-sm">
                <Link className="font-semibold underline" href={`/watch/${movie.id}?source=${i}`}>{s.provider} · {s.label}</Link>
                {s.license && <p className="text-muted">Licence déclarée par le déposant : <a className="underline" href={s.license.url} target="_blank" rel="noreferrer">{s.license.label}</a></p>}
                {s.page && <a className="text-muted underline" href={s.page} target="_blank" rel="noreferrer">Voir la page d'origine</a>}
              </li>
            ))}
          </ul>
        ) : (
          <Notice title="Vidéo actuellement indisponible">{movie.sourceError ?? movie.license?.reason ?? "Aucune source autorisée n'a été trouvée pour cette œuvre."}</Notice>
        )}
      </section>
    </TitleHeader>
  );
}
