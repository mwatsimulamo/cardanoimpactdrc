# CIPot-DR Congo

Site public et administration de **Cardano Learning & Research for Real Use Cases in Goma, DR Congo**, programme mené à Goma (RDC), soutenu par l’Impact Pot des Ambassadeurs Cardano.

Rôle du site : comprendre le programme, s’inscrire, suivre l’avancement, documenter les activités publiées, et gérer les équipes de recherche côté organisateurs.

Les noms « CIPot-DR Congo » et « Cardano Learning & Research for Real Use Cases in Goma, DR Congo » ne se traduisent pas (D-40).

## Stack

| Élément | Version / notes |
| --- | --- |
| Next.js | 16.4.6 (App Router, `src/app`) |
| React | 19.3.0 |
| TypeScript | `strict`, alias `@/*` → `./src/*` |
| Tailwind CSS | 4 |
| Supabase | Clients dans `src/lib/supabase` ; migrations dans `supabase/migrations/` |
| Déploiement | Vercel |

Avant d’écrire du code Next.js, lire le guide de la version installée dans `node_modules/next/dist/docs/01-app/`.

## Documentation

| Document | Contenu |
| --- | --- |
| [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md) | Faits, décisions, hypothèses |
| [`docs/FUNCTIONAL_REQUIREMENTS.md`](docs/FUNCTIONAL_REQUIREMENTS.md) | Exigences et textes d’interface |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Identité visuelle |
| [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Schéma des tables |
| [`docs/SUPABASE.md`](docs/SUPABASE.md) | Variables d’environnement et clients |

Les règles `.cursor/rules/` reprennent les contraintes actionnables. Une même décision se met à jour dans la règle et dans le document correspondant.

## Démarrage local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) (redirection vers `/fr`).

Renseigner `.env.local` avec les valeurs du projet Supabase et le compte admin (voir `docs/SUPABASE.md`). Ne jamais committer `.env.local` ni `RESEND_API_KEY` / `SUPABASE_SERVICE_ROLE_KEY`.

Scripts : `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.

## Parcours principaux

- **Public** (FR / EN) : accueil, programme, inscription, concours, équipes participantes, évaluations, résultats, annonces, activités, FAQ, contact.
- **Espace team leader** (`/equipe`) : ouverture par le seul code remis à l’enregistrement. Panneau Membres : seul le **nom d’utilisateur Cardano Forum** est demandé (obligatoire) ; les courriels viennent de l’enregistrement. Soumission de l’article pendant la période officielle.
- **Administration** : uniquement en français (`/fr/admin`). Un seul compte (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Calendrier, annonces, activités, galerie, résultats, communications, équipes.

## Points d’attention

- Ne pas inventer d’équipe, d’activité, de lauréat, d’heure, d’adresse précise ni de nom de juré.
- Pas de connexion de portefeuille, pas d’API Cardano Forum, pas de mot de passe forum.
- Les sessions et l’atelier s’inscrivent sur Luma ; le concours s’enregistre sur ce site.
- Appliquer les scripts SQL du dossier `supabase/migrations/` sur le projet Supabase avant d’attendre des lectures/écritures réelles.
