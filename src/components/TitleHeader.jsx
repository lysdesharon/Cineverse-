export default function TitleHeader({ title, facts, actions, children }) {
  return (
    <>
      {title.backdrop && (
        <div className="relative h-56 md:h-[26rem]">
          <img src={title.backdrop} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg to-transparent" />
        </div>
      )}
      <div className={`relative mx-auto max-w-6xl px-4 md:px-10 ${title.backdrop ? "-mt-16" : "pt-24"}`}>
        <div className="flex flex-col gap-6 sm:flex-row">
          {title.poster && <img src={title.poster} alt={`Affiche : ${title.title}`} className="w-40 shrink-0 self-start rounded-lg border border-line md:w-60" />}
          <div className="min-w-0">
            <h1 className="text-3xl font-black md:text-4xl">{title.title}</h1>
            {title.originalTitle && title.originalTitle !== title.title && <p className="text-muted">Titre original : {title.originalTitle}</p>}
            <p className="mt-2 text-sm text-muted">{facts.filter(Boolean).join(" · ")}</p>
            <div className="mt-4 flex flex-wrap gap-3">{actions}</div>
            <h2 className="mt-6 font-bold">Synopsis</h2>
            <p className="mt-1 max-w-3xl break-words text-sm leading-6">{title.overview || "Synopsis non disponible."}</p>
          </div>
        </div>
        {title.cast?.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 font-bold">Distribution</h2>
            <ul className="grid grid-cols-2 gap-2 text-sm md:grid-cols-5">
              {title.cast.map((p, i) => <li key={i}>{p.name}<span className="block text-xs text-muted">{p.role}</span></li>)}
            </ul>
          </section>
        )}
        {children}
        {title.trailer && (
          <section className="mt-8">
            <h2 className="mb-2 font-bold">Bande-annonce</h2>
            <iframe className="aspect-video w-full max-w-3xl rounded-lg" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(title.trailer)}`} title={`Bande-annonce de ${title.title}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          </section>
        )}
      </div>
    </>
  );
}
