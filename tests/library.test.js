import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import * as library from "@/store/library";

const film = { id: "ia-test_item", title: "[TEST]", kind: "movie" };

describe("bibliothèque locale", () => {
  it("ajoute puis retire un favori", async () => {
    expect(await library.toggleFavorite(film)).toBe(true);
    expect(await library.listEntries("favorites")).toHaveLength(1);
    expect(await library.toggleFavorite(film)).toBe(false);
    expect(await library.listEntries("favorites")).toHaveLength(0);
  });
  it("sauvegarde la progression et calcule la reprise", async () => {
    await library.saveProgress(film, 120, 600);
    expect(library.resumePosition(await library.getEntry("history", film.id))).toBe(120);
    expect(library.resumePosition({ position: 590, duration: 600 })).toBe(0);
    await library.saveProgress(film, 50, NaN);
    expect((await library.getEntry("history", film.id)).position).toBe(120);
    await library.clearStore("history");
    expect(await library.listEntries("history")).toEqual([]);
  });
  it("conserve les préférences et limite les consultations récentes", async () => {
    await library.savePreferences({ resume: false });
    expect((await library.getPreferences()).resume).toBe(false);
    for (let i = 0; i < 25; i++) await library.addRecent({ ...film, id: `ia-${i}` });
    expect(await library.listEntries("recent")).toHaveLength(20);
  });
});
