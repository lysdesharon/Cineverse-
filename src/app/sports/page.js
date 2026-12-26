import Link from "next/link";
import MovieRow from "@/components/MovieRow";
import Notice from "@/components/Notice";
import { safe } from "@/lib/http";
import { LEAGUES, leagueEvents, searchTeamsAndPlayers } from "@/services/sports";
import { sportRows } from "@/services/youtube";

export const metadata = { title: "Sport" };

function Events({ title, events }) {
  return (
    <section>
      <h2 className="mb-2 font-bold">{title}</h2>
      {!events.length && <p className="text-sm text-muted">Aucune rencontre communiquée.</p>}
      <ul className="space-y-2">
        {events.map((e) => (
          <li key={e.id} className="rounded-lg border border-line bg-surface p-3 text-sm">
            <p className="font-semibold">{e.name} {e.score && <span className="text-brand">{e.score}</span>}</p>
            <p className="text-muted">{[e.date, e.time && `${e.time} UTC`].filter(Boolean).join(" · ")}</p>
            {e.video && <a href={e.video} target="_blank" rel="noreferrer" className="underline">Voir la vidéo sur YouTube</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Sports({ searchParams }) {
  const { league: requested, q = "" } = await searchParams;
  const league = LEAGUES.find((l) => l.id === requested) ?? LEAGUES[0];
  const query = String(q).trim().slice(0, 60);
  const [events, videos, search] = await Promise.all([
    safe(leagueEvents(league.id), { next: [], past: [] }),
    safe(sportRows()),
    query ? safe(searchTeamsAndPlayers(query), { teams: [], players: [] }) : null,
  ]);
  const found = search ? [...search.data.teams, ...search.data.players] : [];

  return (
    <div className="page">
      <h1 className="text-3xl font-black">Sport</h1>
      <p className="mt-1 text-sm text-muted">Calendriers et résultats. CinéVerse ne diffuse pas les matchs en direct.</p>
      <form className="mt-4 flex max-w-md gap-2">
        <input type="hidden" name="league" value={league.id} />
        <input name="q" defaultValue={query} placeholder="Équipe ou joueur" aria-label="Équipe ou joueur" className="h-11 min-w-0 flex-1 rounded-md border border-line bg-surface px-3" />
        <button className="btn-secondary">Chercher</button>
      </form>
      {search?.error && <Notice>{search.error}</Notice>}
      {search && !search.error && !found.length && <Notice>Aucune équipe ni aucun joueur trouvé (la clé gratuite limite la recherche).</Notice>}
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {found.map((f, i) => (
          <li key={i} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3 text-sm">
            {f.image && <img src={f.image} alt="" className="size-12 rounded object-contain" />}
            <span>{f.name}<span className="block text-xs text-muted">{f.detail}</span></span>
          </li>
        ))}
      </ul>
      <nav className="row mt-6" aria-label="Compétitions">
        {LEAGUES.map((l) => <Link key={l.id} href={`/sports?league=${l.id}`} className={`shrink-0 ${l.id === league.id ? "btn-primary" : "btn-secondary"}`}>{l.name}</Link>)}
      </nav>
      {events.error ? <Notice>{events.error}</Notice> : (
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <Events title="Calendrier" events={events.data.next} />
          <Events title="Résultats" events={events.data.past} />
        </div>
      )}
      {videos.error && <Notice>{videos.error}</Notice>}
      {videos.data.map((r) => <MovieRow key={r.title} title={`Vidéos officielles · ${r.title}`} items={r.items} />)}
    </div>
  );
}
