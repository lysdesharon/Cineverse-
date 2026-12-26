export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

export async function getJson(url, { headers, revalidate = 3600, timeout = 9000, source = "API" } = {}) {
  let response;
  try {
    response = await fetch(url, { headers, next: { revalidate }, signal: AbortSignal.timeout(timeout) });
  } catch {
    throw new ApiError(`${source} est injoignable.`);
  }
  if (!response.ok) throw new ApiError(`${source} a répondu avec l'erreur ${response.status}.`, response.status);
  try {
    return await response.json();
  } catch {
    throw new ApiError(`Réponse illisible de ${source}.`);
  }
}

// Une panne d'une source ne doit pas casser toute la page
export async function safe(promise, fallback = []) {
  try {
    return { data: await promise, error: null };
  } catch (error) {
    const message = error instanceof ApiError ? error.message : "Une erreur inattendue s'est produite.";
    return { data: fallback, error: message };
  }
}
