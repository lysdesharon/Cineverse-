"use client";
import { useEffect, useRef, useState } from "react";
import { getEntry, getPreferences, resumePosition, saveProgress } from "@/store/library";

let apiPromise;
const loadApi = () =>
  (apiPromise ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => { apiPromise = null; script.remove(); reject(); };
    document.head.appendChild(script);
  }));

// Lecteur officiel YouTube, avec ses propres commandes
export default function YouTubePlayer({ item, videoId }) {
  const host = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let player, timer, cancelled = false;
    const persist = () => {
      const time = player?.getCurrentTime?.();
      if (time > 0) saveProgress(item, time, player.getDuration()).catch(() => {});
    };

    Promise.all([loadApi(), getPreferences().catch(() => ({})), getEntry("history", item.id).catch(() => null)])
      .then(([YT, preferences, entry]) => {
        if (cancelled) return;
        const target = document.createElement("div");
        host.current.replaceChildren(target);
        player = new YT.Player(target, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: { playsinline: 1, rel: 0, start: preferences.resume ? Math.floor(resumePosition(entry)) : 0 },
          events: {
            onError: () => setError("Cette vidéo est indisponible ou son intégration est interdite."),
            onStateChange: (e) => e.data !== YT.PlayerState.PLAYING && persist(),
          },
        });
        timer = setInterval(() => player.getPlayerState?.() === 1 && persist(), 5000);
      })
      .catch(() => setError("Impossible de charger le lecteur YouTube. Vérifiez votre connexion."));

    return () => {
      cancelled = true;
      persist();
      clearInterval(timer);
      player?.destroy?.();
    };
  }, [item, videoId]);

  return (
    <div>
      <div ref={host} className="aspect-video max-h-[75vh] w-full overflow-hidden rounded-lg bg-black" />
      {error && <p className="mt-2 text-sm text-muted" role="alert">{error}</p>}
    </div>
  );
}
