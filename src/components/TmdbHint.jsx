import Notice from "./Notice";
export default function TmdbHint() {
  return (
    <Notice title="TMDB n'est pas encore configuré">
      Ajoutez TMDB_ACCESS_TOKEN ou TMDB_API_KEY dans le fichier .env.local, puis redémarrez l'application (voir le README).
    </Notice>
  );
}
