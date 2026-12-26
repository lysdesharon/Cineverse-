import "./globals.css";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import ServiceWorker from "@/components/ServiceWorker";

export const metadata = {
  title: { default: "CinéVerse", template: "%s · CinéVerse" },
  description: "Mon espace de streaming personnel : contenus gratuits et légalement accessibles.",
  applicationName: "CinéVerse",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "CinéVerse", statusBarStyle: "black-translucent" },
};
export const viewport = { themeColor: "#E50914", width: "device-width", initialScale: 1, viewportFit: "cover" };
export const dynamic = "force-dynamic";

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <main className="min-h-screen pb-28 lg:pb-12">{children}</main>
        <footer className="px-4 pb-24 text-center text-xs text-muted lg:pb-6">
          Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.
        </footer>
        <BottomNavigation />
        <ServiceWorker />
      </body>
    </html>
  );
}
