import Link from "next/link";
import { notFound } from "next/navigation";
import Notice from "@/components/Notice";
import VideoPlayer from "@/components/VideoPlayer";
import { safe } from "@/lib/http";
import { getTitle } from "@/services/catalog";

export default async function Watch({ params, searchParams }) {
  const { id } = await params;
  const { data: movie, error } = await safe(getTitle(id), null);
  if (error) return <div className="page"><Notice title="Erreur de connexion">{error}</Notice></div>;
  if (!movie) notFound();

  const selected = Math.max(0, Math.min(Number((await searchParams).source) || 0, movie.sources.length - 1));
  const sources = movie.sources.length ? [movie.sources[selected], ...movie.sources.filter((_, i) => i !== selected)] : [];
  const item = { id: movie.id, title: movie.title, year: movie.year, poster: movie.poster, kind: movie.kind, source: movie.source, wide: movie.wide };

  return (
    <div className="page !max-w-6xl">
      <Link href={`/movie/${movie.id}`} className="text-sm text-muted underline">← Retour à la fiche</Link>
      <h1 className="my-3 text-xl font-bold">{movie.title}</h1>
      {sources.length ? <VideoPlayer key={selected} item={item} sources={sources} /> : <Notice title="Vidéo actuellement indisponible">{movie.license?.reason ?? "Aucune source autorisée n'a été trouvée."}</Notice>}
    </div>
  );
}
