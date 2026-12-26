"use client";
import { favoriteKey, toggleFavorite } from "@/store/library";
import { useLibrary } from "@/hooks/useLibrary";

export default function FavoriteButton({ item }) {
  const { entries, loading, error } = useLibrary("favorites");
  const saved = entries.some((e) => e.id === favoriteKey(item));
  return (
    <button type="button" className="btn-secondary" disabled={loading || Boolean(error)} aria-pressed={saved} onClick={() => toggleFavorite(item)}>
      {saved ? "✓ Dans ma liste" : "+ Ajouter à ma liste"}
    </button>
  );
}
