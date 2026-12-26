import { globalSearch } from "@/lib/search";

export async function GET(request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (query.length < 2 || query.length > 80) {
    return Response.json({ error: "La recherche doit contenir entre 2 et 80 caractères." }, { status: 400 });
  }
  return Response.json(await globalSearch(query));
}
