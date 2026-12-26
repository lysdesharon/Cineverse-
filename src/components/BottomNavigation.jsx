"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const TABS = [["/", "Accueil", "home"], ["/movies", "Films", "film"], ["/series", "Séries", "tv"], ["/documentaries", "Docs", "globe"], ["/sports", "Sport", "sport"], ["/search", "Chercher", "search"]];

export default function BottomNavigation() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navigation mobile">
      {TABS.map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] ${pathname === href ? "text-brand" : "text-muted"}`}>
          <Icon name={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
