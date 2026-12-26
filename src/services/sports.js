import { getJson } from "@/lib/http";

export const LEAGUES = [
  { id: "4334", name: "Ligue 1" },
  { id: "4328", name: "Premier League" },
  { id: "4480", name: "Ligue des champions" },
  { id: "4387", name: "NBA" },
];

const sportsDb = (path) =>
  getJson(`https://www.thesportsdb.com/api/v1/json/${process.env.THESPORTSDB_API_KEY || "123"}/${path}`, {
    source: "TheSportsDB",
    revalidate: 900,
  });

const youtubeLink = (url) => (/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(url ?? "") ? url : null);

const toEvent = (e) => ({
  id: e.idEvent,
  name: e.strEvent,
  date: e.dateEvent,
  time: e.strTime?.slice(0, 5) ?? null,
  score: e.intHomeScore != null && e.intAwayScore != null ? `${e.intHomeScore} - ${e.intAwayScore}` : null,
  video: youtubeLink(e.strVideo),
});

export async function leagueEvents(leagueId) {
  const [next, past] = await Promise.all([
    sportsDb(`eventsnextleague.php?id=${leagueId}`),
    sportsDb(`eventspastleague.php?id=${leagueId}`),
  ]);
  return { next: (next.events ?? []).map(toEvent), past: (past.events ?? []).map(toEvent) };
}

export async function searchTeamsAndPlayers(query) {
  const q = encodeURIComponent(query);
  const [teams, players] = await Promise.all([sportsDb(`searchteams.php?t=${q}`), sportsDb(`searchplayers.php?p=${q}`)]);
  return {
    teams: (teams.teams ?? []).map((t) => ({ id: t.idTeam, name: t.strTeam, detail: t.strLeague, image: t.strBadge })),
    players: (players.player ?? []).map((p) => ({ id: p.idPlayer, name: p.strPlayer, detail: p.strTeam, image: p.strThumb })),
  };
}
