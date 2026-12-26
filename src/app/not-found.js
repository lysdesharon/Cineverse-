import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page text-center">
      <h1 className="text-2xl font-bold">Contenu introuvable</h1>
      <Link href="/" className="btn-primary mt-5">Retour à l'accueil</Link>
    </div>
  );
}
