export const GENRES = [
  { label: "Action", subject: "action", tmdb: 28 },
  { label: "Drame", subject: "drama", tmdb: 18 },
  { label: "Comédie", subject: "comedy", tmdb: 35 },
  { label: "Horreur", subject: "horror", tmdb: 27 },
  { label: "Western", subject: "western", tmdb: 37 },
  { label: "Animation", subject: "animation", tmdb: 16 },
  { label: "Documentaire", subject: "documentary", tmdb: 99 },
  { label: "Science-fiction", subject: "science fiction", tmdb: 878 },
];

const simplify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/-/g, " ").trim();

export const findGenre = (query) =>
  GENRES.find((g) => [g.label, g.subject].some((name) => simplify(name) === simplify(query))) ?? null;
