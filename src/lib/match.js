export const normalizeTitle = (title) =>
  String(title ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\(\s*\d{4}\s*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^(the|a|an|le|la|les|l) /, "")
    .trim();

// Titre ET année obligatoires ; durée et réalisateur confirment quand ils sont connus
export function isSameWork(movie, candidate) {
  const titles = [movie.title, movie.originalTitle].filter(Boolean).map(normalizeTitle).filter(Boolean);
  if (!titles.includes(normalizeTitle(candidate.title))) return false;
  if (!movie.year || !candidate.year || Math.abs(movie.year - candidate.year) > 1) return false;
  if (movie.runtime && candidate.runtime && Math.abs(movie.runtime - candidate.runtime) > movie.runtime * 0.15) {
    return false;
  }
  if (movie.director && candidate.creator) {
    const lastName = normalizeTitle(movie.director).split(" ").pop();
    if (!normalizeTitle(candidate.creator).includes(lastName)) return false;
  }
  return true;
}
