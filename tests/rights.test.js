import { describe, expect, it } from "vitest";
import { checkLicense, isMajorStudioRelease } from "@/lib/rights";

const PD = "http://creativecommons.org/publicdomain/mark/1.0/";

describe("licences", () => {
  it("refuse une œuvre sans licence, même ancienne", () => {
    expect(checkLicense({}, 1920).allowed).toBe(false);
    expect(checkLicense({ licenseurl: "http://example.com/free" }, 1920).allowed).toBe(false);
  });
  it("accepte le domaine public seulement avec une année plausible", () => {
    expect(checkLicense({ licenseurl: PD }, 1968).allowed).toBe(true);
    expect(checkLicense({ licenseurl: PD }, 2019).allowed).toBe(false);
    expect(checkLicense({ licenseurl: PD }, null).allowed).toBe(false);
  });
  it("accepte Creative Commons et CC0", () => {
    expect(checkLicense({ licenseurl: "https://creativecommons.org/licenses/by/3.0/" }, 2010).label).toBe("Creative Commons BY");
    expect(checkLicense({ licenseurl: "https://creativecommons.org/publicdomain/zero/1.0/" }, 2020).allowed).toBe(true);
  });
  it("n'accepte pas un faux domaine creativecommons", () => {
    expect(checkLicense({ licenseurl: "https://evil.test/?u=https://creativecommons.org/licenses/by/3.0/" }, 2000).allowed).toBe(false);
  });
  it("écarte les films récents de grands studios", () => {
    expect(isMajorStudioRelease({ year: 1999, companies: ["Warner Bros. Pictures"] })).toBe(true);
    expect(isMajorStudioRelease({ year: 1940, companies: ["Columbia Pictures"] })).toBe(false);
  });
});
