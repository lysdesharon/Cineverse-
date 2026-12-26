import Link from "next/link";
import FavoriteButton from "./FavoriteButton";

export default function HeroBanner({ item }) {
  const playable = item.sources?.length > 0;
  const image = item.backdrop || item.poster;
  return (
    <section className="relative flex min-h-[70svh] items-end overflow-hidden md:min-h-[75vh]">
      {image && <img src={image} alt="" className={`absolute inset-0 size-full object-cover ${item.backdrop ? "" : "scale-110 opacity-50 blur-md"}`} />}
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-6 md:px-10 md:pb-12">
        <h1 className="max-w-3xl text-3xl font-black md:text-6xl">{item.title}</h1>
        <p className="mt-2 text-sm text-muted">{[item.year, item.genres?.join(", ")].filter(Boolean).join(" · ")}</p>
        <p className="mt-3 line-clamp-3 max-w-2xl text-sm md:text-base">{item.overview}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {playable ? <Link href={`/watch/${item.id}`} className="btn-primary">▶ Regarder</Link> : <Link href={`/movie/${item.id}`} className="btn-primary">Voir la fiche</Link>}
          <FavoriteButton item={item} />
        </div>
      </div>
    </section>
  );
}
