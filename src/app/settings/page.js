import Settings from "@/components/Settings";
import { isTmdbConfigured } from "@/services/tmdb";
import { isYoutubeConfigured } from "@/services/youtube";

export const metadata = { title: "Paramètres" };

export default function Page() {
  // Seuls des booléens sont transmis au navigateur, jamais les clés
  return <Settings services={[["TMDB", isTmdbConfigured()], ["YouTube", isYoutubeConfigured()], ["Internet Archive (sans clé)", true], ["TheSportsDB (clé gratuite)", true]]} />;
}
