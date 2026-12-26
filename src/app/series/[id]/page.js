import Link from "next/link";
import { notFound } from "next/navigation";
import FavoriteButton from "@/components/FavoriteButton";
import Notice from "@/components/Notice";
import TitleHeader from "@/components/TitleHeader";
import TrackView from "@/components/TrackView";
import { safe } from "@/lib/http";
import { parseId } from "@/lib/ids";
import { getSeason, getSeries, isTmdbConfigured } from "@/services/tmdb";

export default async function SeriesDetails({ params, searchParams }) {
  const parsed = parseId((await params).id);
  if (parsed?.provider !== "tmdb" || !isTmdbConfigured()) notFound();
  const { data: series, error } = await safe(getSeries(parsed.key), null);
  if (!series) return <div className="page"><Notice title="Fiche indisponible">{error}</Notice></div>;

  const requested = Number((await searchParams).season);
  const season = series.seasons.find((s) => s.season_number === requested) ?? series.seasons[0];
  const episodes = season ? await safe(getSeason(parsed.key, season.season_number)) : { data: [] };
  const item = { id: series.id, title: series.title, year: series.year, poster: series.poster, kind: "tv", source: "TMDB" };

  return (
    <TitleHeader title={series} facts={[series.year, series.genres.join(", ")]} actions={<FavoriteButton item={item} />}>
      <TrackView item={{ ...item, id: `tv:${item.id}` }} />
      <Notice title="Vidéo actuellement indisponible">Aucune source autorisée n'est reliée aux épisodes de cette série.</Notice>
      <nav className="row mt-8" aria-label="Saisons">
        {series.seasons.map((s) => (
          <Link key={s.season_number} href={`?season=${s.season_number}`} scroll={false} className={`shrink-0 ${s === season ? "btn-primary" : "btn-secondary"}`}>{s.name}</Link>
        ))}
      </nav>
      {episodes.error && <Notice>{episodes.error}</Notice>}
      <ol className="mt-3 divide-y divide-line">
        {episodes.data.map((e) => (
          <li key={e.number} className="flex gap-4 py-4">
            {e.still && <img src={e.still} alt="" loading="lazy" className="h-20 w-32 shrink-0 rounded-md object-cover" />}
            <div>
              <p className="font-semibold">{e.number}. {e.title}</p>
              <p className="mt-1 line-clamp-3 text-sm text-muted">{e.overview}</p>
            </div>
          </li>
        ))}
      </ol>
    </TitleHeader>
  );
}
