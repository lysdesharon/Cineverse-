// Vérification des droits : sans licence explicite et plausible, pas de lecture.
// Sur Internet Archive la licence est déclarée par le déposant : ces règles réduisent
// le risque, elles ne constituent pas une garantie juridique.
const PUBLIC_DOMAIN_CUTOFF = 1978;

const MAJOR_STUDIOS = /\b(disney|pixar|marvel|lucasfilm|warner|universal|paramount|columbia|sony pictures|20th century|twentieth century|lionsgate|dreamworks|netflix|amazon|apple studios|gaumont|path[eé]|studiocanal)\b/i;

export function checkLicense(metadata = {}, year = null) {
  const url = [metadata.licenseurl].flat().find(Boolean);
  const match = /^https?:\/\/(?:www\.)?creativecommons\.org\/(publicdomain\/(?:mark|zero)|publicdomain\/?$|licenses\/(?:by|by-sa|by-nc|by-nd|by-nc-sa|by-nc-nd))(?=\/|$)/i.exec(url ?? "");
  if (!match) return { allowed: false, reason: "Aucune licence libre déclarée." };

  const type = match[1].toLowerCase();
  if (type.startsWith("publicdomain")) {
    const zero = type.endsWith("zero");
    if (!zero && (!year || year >= PUBLIC_DOMAIN_CUTOFF)) {
      return { allowed: false, reason: "Domaine public non plausible pour cette année." };
    }
    return { allowed: true, url, label: zero ? "CC0 (domaine public)" : "Domaine public", declared: true };
  }
  return { allowed: true, url, label: `Creative Commons ${type.split("/")[1].toUpperCase()}`, declared: true };
}

export function isMajorStudioRelease(movie) {
  return (
    Number(movie?.year) >= PUBLIC_DOMAIN_CUTOFF &&
    (movie.companies ?? []).some((name) => MAJOR_STUDIOS.test(name))
  );
}
