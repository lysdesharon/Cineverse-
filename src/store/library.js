// Données personnelles, stockées uniquement sur cet appareil (IndexedDB)
import { openDB } from "idb";

let database;
const db = () =>
  (database ??= openDB("cineverse", 1, {
    upgrade(d) {
      for (const name of ["favorites", "history", "recent"]) d.createObjectStore(name, { keyPath: "id" });
      d.createObjectStore("preferences");
    },
  }));

export const DEFAULT_PREFERENCES = { resume: true, volume: 1 };
export const CHANGE_EVENT = "cineverse:library";
const changed = () => globalThis.dispatchEvent?.(new Event(CHANGE_EVENT));

const summary = ({ id, title, year, poster, kind, source, wide }) => ({ id, title, year, poster, kind, source, wide });
const newestFirst = (entries) => entries.sort((a, b) => b.updatedAt - a.updatedAt);

export const listEntries = async (store) => newestFirst(await (await db()).getAll(store));
export const getEntry = async (store, id) => (await db()).get(store, id);

export async function toggleFavorite(item) {
  const d = await db();
  const key = favoriteKey(item);
  const exists = await d.get("favorites", key);
  if (exists) await d.delete("favorites", key);
  else await d.put("favorites", { ...summary(item), id: key, updatedAt: Date.now() });
  changed();
  return !exists;
}

// Les séries et les films TMDB partagent les mêmes numéros : on les distingue
export const favoriteKey = (item) => (item.kind === "tv" ? `tv:${item.id}` : item.id);

export async function saveProgress(item, position, duration) {
  if (!Number.isFinite(position) || !Number.isFinite(duration) || duration <= 0) return;
  await (await db()).put("history", { ...summary(item), position, duration, updatedAt: Date.now() });
  changed();
}

// Pas de reprise dans les 10 premières secondes ni une fois le film pratiquement terminé
export const resumePosition = (entry) =>
  entry && entry.position > 10 && entry.position < entry.duration * 0.95 ? entry.position : 0;

export async function addRecent(item) {
  const d = await db();
  await d.put("recent", { ...summary(item), updatedAt: Date.now() });
  const extra = newestFirst(await d.getAll("recent")).slice(20);
  await Promise.all(extra.map((e) => d.delete("recent", e.id)));
}

export async function removeEntry(store, id) {
  await (await db()).delete(store, id);
  changed();
}

export async function clearStore(store) {
  await (await db()).clear(store);
  changed();
}

export const getPreferences = async () => ({
  ...DEFAULT_PREFERENCES,
  ...(await (await db()).get("preferences", "main")),
});

export async function savePreferences(patch) {
  await (await db()).put("preferences", { ...(await getPreferences()), ...patch }, "main");
  changed();
}
