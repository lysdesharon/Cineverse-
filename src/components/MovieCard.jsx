"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export const hrefFor = (item) =>
  item.kind === "tv" ? `/series/${item.id.replace(/^tv:/, "")}` : `/movie/${item.id}`;

export default function MovieCard({ item, progress }) {
  const [broken, setBroken] = useState(false);
  const image = useRef(null);
  // L'erreur de chargement peut survenir avant que React n'écoute l'événement
  useEffect(() => {
    if (image.current?.complete && !image.current.naturalWidth) setBroken(true);
  }, []);
  return (
    <Link href={hrefFor(item)} className="group block">
      <div className={`relative overflow-hidden rounded-lg border border-line bg-surface ${item.wide ? "aspect-video" : "aspect-[2/3]"}`}>
        {item.poster && !broken ? (
          <img ref={image} src={item.poster} alt="" loading="lazy" onError={() => setBroken(true)} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <span className="grid size-full place-items-center p-3 text-center text-sm text-muted">{item.title}</span>
        )}
        {progress > 0 && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <span className="block h-full bg-brand" style={{ width: `${Math.min(progress, 1) * 100}%` }} />
          </span>
        )}
      </div>
      <p className="mt-2 truncate text-sm font-medium">{item.title}</p>
      <p className="truncate text-xs text-muted">{[item.year, item.source].filter(Boolean).join(" · ")}</p>
    </Link>
  );
}
