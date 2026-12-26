import MovieCard from "./MovieCard";

export default function MovieRow({ title, items = [], error }) {
  if (!items.length && !error) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold md:text-xl">{title}</h2>
      {error && <p className="rounded-md border border-line bg-surface p-3 text-sm text-muted" role="alert">{error}</p>}
      <div className="row">
        {items.map((item) => (
          <div key={`${item.kind}-${item.id}`} className={`shrink-0 snap-start ${item.wide ? "w-64 md:w-80" : "w-36 md:w-48"}`}>
            <MovieCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
