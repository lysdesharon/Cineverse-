"use client";
export default function ErrorPage({ reset }) {
  return (
    <div className="page text-center">
      <h1 className="text-2xl font-bold">Un problème est survenu</h1>
      <p className="mt-2 text-muted">Vérifiez votre connexion, puis réessayez.</p>
      <button type="button" className="btn-primary mt-5" onClick={reset}>Réessayer</button>
    </div>
  );
}
