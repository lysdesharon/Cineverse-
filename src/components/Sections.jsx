import { safe } from "@/lib/http";
import MovieRow from "./MovieRow";
import Notice from "./Notice";

// Charge des rangées en parallèle ; chaque rangée gère sa propre erreur
export default async function Sections({ sections }) {
  const loaded = await Promise.all(sections.map(async ([title, load]) => ({ title, ...(await safe(load())) })));
  const empty = loaded.every((s) => !s.data.length && !s.error);
  if (empty) return <Notice title="Rien à afficher">Aucun contenu n'a été trouvé pour le moment.</Notice>;
  return loaded.map((s) => <MovieRow key={s.title} title={s.title} items={s.data} error={s.error} />);
}
