"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/format";
import { getEntry, getPreferences, resumePosition, savePreferences, saveProgress } from "@/store/library";
import LoadingSpinner from "./LoadingSpinner";
import YouTubePlayer from "./YouTubePlayer";

const ERRORS = {
  unavailable: ["Vidéo indisponible", "La source ne fournit pas ce fichier pour le moment."],
  format: ["Format non compatible", "Ce navigateur ne sait pas lire ce format. Essayez une autre source."],
  network: ["Erreur de connexion", "Vérifiez votre connexion, puis réessayez."],
};

export default function VideoPlayer({ item, sources }) {
  const [index, setIndex] = useState(0);
  const source = sources[index];
  return (
    <div>
      {source.type === "youtube"
        ? <YouTubePlayer item={item} videoId={source.videoId} />
        : <FilePlayer key={source.url} item={item} source={source} />}
      {sources.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Sources disponibles">
          {sources.map((s, i) => (
            <button type="button" key={s.url ?? s.videoId} aria-pressed={i === index} onClick={() => setIndex(i)} className={i === index ? "btn-primary" : "btn-secondary"}>
              {s.provider} · {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilePlayer({ item, source }) {
  const video = useRef(null);
  const frame = useRef(null);
  const lastSave = useRef(0);
  const [state, setState] = useState({ status: "loading", playing: false, time: 0, duration: 0, volume: 1, muted: false });
  const [attempt, setAttempt] = useState(0);
  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), []);

  const persist = useCallback(() => {
    const v = video.current;
    if (v?.currentTime > 0) saveProgress(item, v.currentTime, v.duration).catch(() => {});
  }, [item]);

  useEffect(() => {
    const v = video.current;
    let hls;
    let cancelled = false;
    update({ status: "loading" });

    if (/\.m3u8($|\?)/i.test(source.url) && !v.canPlayType("application/vnd.apple.mpegurl")) {
      import("hls.js").then(({ default: Hls }) => {
        if (cancelled) return;
        if (!Hls.isSupported()) return update({ status: "format" });
        hls = new Hls();
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) update({ status: data.type === Hls.ErrorTypes.NETWORK_ERROR ? "network" : "format" });
        });
        hls.loadSource(source.url);
        hls.attachMedia(v);
      });
    } else if (source.mime && !v.canPlayType(source.mime)) {
      update({ status: "format" });
    } else {
      v.src = source.url;
    }

    getPreferences().then((p) => { if (!cancelled) v.volume = p.volume; }).catch(() => {});
    window.addEventListener("pagehide", persist);
    return () => {
      cancelled = true;
      persist();
      window.removeEventListener("pagehide", persist);
      hls?.destroy();
      v.removeAttribute("src");
      v.load();
    };
  }, [source, attempt, persist, update]);

  const onMetadata = async () => {
    const v = video.current;
    update({ duration: v.duration });
    try {
      const [preferences, entry] = await Promise.all([getPreferences(), getEntry("history", item.id)]);
      const position = preferences.resume ? resumePosition(entry) : 0;
      if (position) v.currentTime = position;
    } catch {}
  };

  const onError = () => {
    const code = video.current?.error?.code;
    if (!code) return;
    update({ status: !navigator.onLine || code === 2 ? "network" : code === 3 ? "format" : "unavailable" });
  };

  const togglePlay = () => {
    const v = video.current;
    if (v.paused) v.play().catch(() => update({ playing: false }));
    else v.pause();
  };
  const seek = (time) => { video.current.currentTime = Math.max(0, Math.min(time, state.duration)); };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (frame.current.requestFullscreen) frame.current.requestFullscreen();
    else video.current.webkitEnterFullscreen?.(); // iPhone
  };
  const onKeyDown = (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === " " && e.target.tagName === "BUTTON") return;
    const actions = { " ": togglePlay, k: togglePlay, ArrowLeft: () => seek(state.time - 10), ArrowRight: () => seek(state.time + 10), f: toggleFullscreen, m: () => { video.current.muted = !video.current.muted; } };
    if (actions[e.key]) { e.preventDefault(); actions[e.key](); }
  };

  const failed = ERRORS[state.status];
  return (
    <div ref={frame} tabIndex={0} onKeyDown={onKeyDown} className="flex flex-col justify-center overflow-hidden rounded-lg border border-line bg-black">
      <div className="relative aspect-video max-h-[75vh] w-full">
        <video
          ref={video}
          playsInline
          preload="metadata"
          className="size-full"
          onClick={togglePlay}
          onLoadedMetadata={onMetadata}
          onCanPlay={() => update({ status: "ready" })}
          onWaiting={() => update({ status: "loading" })}
          onPlaying={() => update({ status: "ready", playing: true })}
          onPause={() => { update({ playing: false }); persist(); }}
          onTimeUpdate={(e) => {
            update({ time: e.currentTarget.currentTime });
            if (Date.now() - lastSave.current > 5000) { lastSave.current = Date.now(); persist(); }
          }}
          onDurationChange={(e) => update({ duration: e.currentTarget.duration })}
          onVolumeChange={(e) => update({ volume: e.currentTarget.volume, muted: e.currentTarget.muted })}
          onError={onError}
        />
        {state.status === "loading" && <div className="pointer-events-none absolute inset-0 grid place-items-center"><LoadingSpinner label="Chargement de la vidéo…" /></div>}
        {failed && (
          <div className="absolute inset-0 grid place-content-center gap-2 bg-black p-4 text-center" role="alert">
            <p className="font-semibold">{failed[0]}</p>
            <p className="text-sm text-muted">{failed[1]}</p>
            <button type="button" className="btn-secondary mx-auto" onClick={() => setAttempt((n) => n + 1)}>Réessayer</button>
          </div>
        )}
      </div>
      <div className="space-y-1 p-2">
        <input type="range" min="0" max={state.duration || 0} step="0.1" value={state.time} onChange={(e) => seek(Number(e.target.value))} aria-label="Progression" aria-valuetext={formatTime(state.time)} className="h-6 w-full accent-brand" />
        <div className="flex items-center gap-2 text-sm">
          <button type="button" className="btn-secondary" onClick={togglePlay} disabled={Boolean(failed)}>{state.playing ? "Pause" : "Lecture"}</button>
          <span className="tabular-nums text-muted">{formatTime(state.time)} / {formatTime(state.duration)}</span>
          <button type="button" className="btn-secondary ml-auto !px-3" onClick={() => { video.current.muted = !state.muted; }} aria-pressed={state.muted}>{state.muted ? "🔇" : "🔊"}<span className="sr-only">Couper le son</span></button>
          <input type="range" min="0" max="1" step="0.05" value={state.muted ? 0 : state.volume} onChange={(e) => { const v = Number(e.target.value); video.current.muted = false; video.current.volume = v; savePreferences({ volume: v }).catch(() => {}); }} aria-label="Volume" className="hidden w-24 accent-brand sm:block" />
          <button type="button" className="btn-secondary !px-3" onClick={toggleFullscreen}>Plein écran</button>
        </div>
      </div>
    </div>
  );
}
