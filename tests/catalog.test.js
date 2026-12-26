import { afterEach, describe, expect, it, vi } from "vitest";
import { isSameWork } from "@/lib/match";
import { parseId } from "@/lib/ids";
import { formatTime, parseRuntime } from "@/lib/format";
import { findGenre } from "@/lib/genres";
import { safe } from "@/lib/http";
import { findSourcesFor, getArchiveItem, listArchive, playableFiles } from "@/services/archive";

const movie = { title: "La Nuit des morts-vivants", originalTitle: "Night of the Living Dead", year: 1968, runtime: 96 };
const respond = (body, ok = true) => ({ ok, status: ok ? 200 : 503, json: async () => body });
afterEach(() => vi.unstubAllGlobals());

describe("correspondance", () => {
  it("exige le titre et l'année", () => {
    expect(isSameWork(movie, { title: "Night of the Living Dead (1968)", year: 1968 })).toBe(true);
    expect(isSameWork(movie, { title: "Night of the Living Dead", year: 1990 })).toBe(false);
    expect(isSameWork(movie, { title: "Night of the Living Dead", year: null })).toBe(false);
  });
  it("rejette une durée incompatible", () => {
    expect(isSameWork(movie, { title: "Night of the Living Dead", year: 1968, runtime: 3 })).toBe(false);
  });
});

describe("utilitaires", () => {
  it("valide les identifiants", () => {
    expect(parseId("tmdb-10331")).toEqual({ provider: "tmdb", key: "10331" });
    expect(parseId("ia-../secret")).toBeNull();
    expect(parseId("10331")).toBeNull();
  });
  it("formate les durées et reconnaît les genres", () => {
    expect(formatTime(3725)).toBe("1:02:05");
    expect(parseRuntime("1:35:20")).toBe(95);
    expect(parseRuntime("95 min")).toBe(95);
    expect(findGenre("science fiction")?.tmdb).toBe(878);
  });
  it("transforme une panne en message", async () => {
    vi.stubGlobal("fetch", async () => { throw new Error("offline"); });
    const result = await safe(listArchive("classics"));
    expect(result.data).toEqual([]);
    expect(result.error).toContain("injoignable");
  });
});

describe("Internet Archive", () => {
  const files = [
    { name: "film.avi", format: "Cinepack" },
    { name: "secret.mp4", format: "h.264", private: "true" },
    { name: "low res.mp4", format: "512Kb MPEG4" },
    { name: "film.mp4", format: "h.264", length: "5760" },
  ];

  it("garde les seuls fichiers lisibles et publics, H.264 d'abord", () => {
    const result = playableFiles("test_item", files);
    expect(result.map((f) => f.url)).toEqual([
      "https://archive.org/download/test_item/film.mp4",
      "https://archive.org/download/test_item/low%20res.mp4",
    ]);
  });

  it("ne fournit aucune source sans licence", async () => {
    vi.stubGlobal("fetch", async () => respond({ metadata: { mediatype: "movies", title: "X", year: "1950" }, files }));
    expect((await getArchiveItem("test_item")).sources).toEqual([]);
  });

  it("associe une source à un film après vérification", async () => {
    const metadata = { identifier: "test_item", mediatype: "movies", title: "Night of the Living Dead", year: "1968", licenseurl: "http://creativecommons.org/publicdomain/mark/1.0/" };
    vi.stubGlobal("fetch", async (url) =>
      respond(url.includes("advancedsearch") ? { response: { docs: [metadata] } } : { metadata, files })
    );
    const sources = await findSourcesFor(movie);
    expect(sources).toHaveLength(1);
    expect(sources[0].url).toContain("/download/test_item/");
    expect(await findSourcesFor({ ...movie, year: 1990 })).toEqual([]);
  });
});
