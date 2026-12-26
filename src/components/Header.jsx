"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import SearchBar from "./SearchBar";

const LINKS = [["/", "Accueil"], ["/movies", "Films"], ["/series", "Séries"], ["/documentaries", "Documentaires"], ["/sports", "Sport"]];
const ACTIONS = [["/my-list", "Ma liste", "list"], ["/history", "Historique", "clock"], ["/settings", "Paramètres", "settings"]];

export default function Header() {
  const pathname = usePathname();
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-4 md:px-10">
        <Link href="/" className="text-xl font-black tracking-tight">
          Ciné<span className="text-brand">Verse</span>
        </Link>
        <nav className="ml-4 hidden gap-5 text-sm lg:flex" aria-label="Navigation principale">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={pathname === href ? "font-semibold text-ink" : "text-muted hover:text-ink"}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          {pathname !== "/search" && <div className="hidden w-64 xl:block"><SearchBar compact /></div>}
          <Link href="/search" aria-label="Recherche" className="grid size-11 place-items-center xl:hidden"><Icon name="search" /></Link>
          {ACTIONS.map(([href, label, icon]) => (
            <Link key={href} href={href} aria-label={label} title={label} className={`grid size-11 place-items-center ${pathname === href ? "text-brand" : "text-muted hover:text-ink"}`}>
              <Icon name={icon} />
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
