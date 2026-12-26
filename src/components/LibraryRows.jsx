"use client";
import { useLibrary } from "@/hooks/useLibrary";
import MovieRow from "./MovieRow";

export default function LibraryRows() {
  const favorites = useLibrary("favorites");
  return <MovieRow title="Ma sélection" items={favorites.entries} />;
}
