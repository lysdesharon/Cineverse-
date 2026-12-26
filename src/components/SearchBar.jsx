"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDebounce } from "@/hooks/useDebounce";
import { hrefFor } from "./MovieCard";

export default function SearchBar({ compact = false, initialValue = "" }) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ items: [], loading: false, error: null, query: "" });
  const query = useDebounce(value.trim(), 350);
  const box = useRef(null);

  useEffect(() => {
    if (!open || query.length < 2) return;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json) => {
        const items = [...json.movies, ...json.series, ...json.documentaries, ...json.playable].slice(0, 6);
        setState({ items, loading: false, error: json.errors[0] ?? null, query });
      })
      .catch(() => !controller.signal.aborted && setState({ items: [], loading: false, error: "Recherche impossible. Vérifiez votre connexion.", query }));
    return () => controller.abort();
  }, [query, open]);

  const submit = (event) => {
    event.preventDefault();
    if (!value.trim()) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(value.trim())}`);
  };

  return (
    <form ref={box} onSubmit={submit} role="search" className="relative" onBlur={(e) => !box.current.contains(e.relatedTarget) && setOpen(false)}>
      <input
        type="search"
        value={value}
        onChange={(e) => { setValue(e.target.value); setOpen(true); }}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="Film, série, documentaire, genre…"
        aria-label="Rechercher"
        className={`w-full rounded-md border border-line bg-surface px-4 text-base ${compact ? "h-10 md:text-sm" : "h-12"}`}
      />
      {open && query.length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-line bg-surface shadow-2xl">
          {state.loading && <p className="p-3 text-sm text-muted" role="status">Recherche…</p>}
          {!state.loading && state.error && <p className="p-3 text-sm text-muted" role="alert">{state.error}</p>}
          {!state.loading && !state.items.length && state.query === query && <p className="p-3 text-sm text-muted">Aucun résultat.</p>}
          {!state.loading && state.items.map((item) => (
            <Link key={`${item.kind}-${item.id}`} href={hrefFor(item)} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-line">
              {item.title} <span className="text-muted">{[item.year, item.source].filter(Boolean).join(" · ")}</span>
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}
