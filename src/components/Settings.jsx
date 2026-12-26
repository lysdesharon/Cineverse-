"use client";
import { useEffect, useState } from "react";
import { clearStore, DEFAULT_PREFERENCES, getPreferences, savePreferences } from "@/store/library";
import Notice from "./Notice";

export default function Settings({ services }) {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getPreferences().then(setPreferences).catch(() => setMessage("Stockage local indisponible."));
    const capture = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);

  const change = async (patch) => {
    setPreferences((p) => ({ ...p, ...patch }));
    await savePreferences(patch);
  };
  const erase = async () => {
    if (!window.confirm("Effacer la liste et l'historique de cet appareil ?")) return;
    await Promise.all(["favorites", "history", "recent"].map(clearStore));
    setMessage("Données effacées.");
  };

  return (
    <div className="page !max-w-2xl">
      <h1 className="text-3xl font-black">Paramètres</h1>
      <label className="mt-6 flex min-h-11 items-center justify-between gap-4">
        Reprendre la lecture là où je me suis arrêté
        <input type="checkbox" className="size-5 accent-brand" checked={preferences.resume} onChange={(e) => change({ resume: e.target.checked })} />
      </label>
      <Notice title="Installer l'application">
        <p>iPhone : Safari, bouton Partager, puis « Sur l'écran d'accueil ».</p>
        <p>Android et Windows : menu du navigateur, puis « Installer l'application ».</p>
        {installPrompt && <button type="button" className="btn-primary mt-3" onClick={() => { installPrompt.prompt(); setInstallPrompt(null); }}>Installer CinéVerse</button>}
      </Notice>
      <Notice title="Sources de données">
        {services.map(([name, ready]) => <p key={name}>{ready ? "✓" : "✗"} {name} : {ready ? "configuré" : "clé manquante"}</p>)}
      </Notice>
      <Notice title="Mes données">
        <p>Elles restent sur cet appareil, sans compte et sans synchronisation.</p>
        <button type="button" className="btn-secondary mt-3" onClick={erase}>Effacer mes données</button>
      </Notice>
      {message && <p className="mt-3 text-sm" role="status">{message}</p>}
    </div>
  );
}
