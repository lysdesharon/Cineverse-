# CinéVerse

PWA de streaming personnelle : contenus gratuits et légalement accessibles.

## Démarrer (Windows, macOS, Linux)

1. Installez Node.js 22 LTS ou plus récent : https://nodejs.org
2. Dans le dossier `cineverse` :

```
npm install
copy .env.example .env.local      (macOS/Linux : cp .env.example .env.local)
npm run dev
```

3. Ouvrez http://localhost:3000

Version de production : `npm run build` puis `npm start`. Tests : `npm test`.

## Obtenir les clés (gratuites)

| Variable | Où l'obtenir | Sans elle |
|---|---|---|
| `TMDB_ACCESS_TOKEN` (ou `TMDB_API_KEY`) | Compte sur themoviedb.org, Paramètres, API, usage personnel | Pas d'affiches TMDB, de séries ni de fiches riches |
| `YOUTUBE_API_KEY` | console.cloud.google.com : créer un projet, activer « YouTube Data API v3 », Identifiants, Créer une clé API | Pas de vidéos YouTube |
| `THESPORTSDB_API_KEY` | La clé publique `123` est préremplie | (limitée en résultats) |

Internet Archive ne demande pas de clé. Redémarrez après toute modification de `.env.local`.

## Mettre sur le téléphone

L'installation exige HTTPS. Le plus simple : mettre le projet sur GitHub, l'importer sur vercel.com
(offre gratuite non commerciale) et y saisir les variables d'environnement.
L'adresse obtenue est publique : ne la partagez pas si l'application reste personnelle.

- iPhone : Safari, Partager, « Sur l'écran d'accueil »
- Android / Windows : menu du navigateur, « Installer l'application »

## Règles de disponibilité et limites

- Une fiche TMDB ne signifie pas qu'un film est lisible. « Regarder » n'est actif qu'avec une source.
- Internet Archive : il faut une licence Creative Commons ou domaine public déclarée. Le domaine public
  n'est accepté que pour les œuvres d'avant 1978. La licence est **déclarée par le déposant** : ce filtre
  réduit le risque mais ne garantit pas les droits, qui varient aussi selon le pays.
- Association TMDB/Archive : titre et année (±1), puis durée et réalisateur/créateur quand ils sont
  renseignés. Volontairement strict : certains films libres ne seront pas reliés.
- Grands studios (1978 et après) : aucune association automatique.
- Seuls MP4 et WebM sont proposés pour Internet Archive.
- YouTube : chaînes choisies dans `.env.local`, lecteur officiel. La recherche globale n'inclut pas YouTube.
- Sport : calendriers, résultats et liens. Aucune retransmission en direct.
- Séries : fiches, saisons et bandes-annonces ; aucune source d'épisodes n'est reliée.
- TMDB demande aussi d'afficher son logo dans les crédits : à ajouter depuis leur page officielle
  avant tout partage (la mention texte est déjà en pied de page).

## Architecture

```
src/app/         pages et route /api/search
src/components/  interface et lecteurs
src/services/    accès aux API (serveur uniquement)
src/lib/         droits, correspondance, formats
src/store/       données personnelles (IndexedDB)
public/          manifest, icônes, service worker, page hors ligne
tests/           tests unitaires
```
