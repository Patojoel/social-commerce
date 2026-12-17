# CLAUDE.md

Règles communes du projet pour Claude Code : orchestration des agents, mode de travail, stack, commandes, frontend, environnement. L'architecture backend est dans `backend/CLAUDE.md` : **la lire avant toute tâche back**. Tous les chemins sont relatifs à la racine du dépôt. Les `<…>` restants sont à compléter.

**Projet** : `social-commerce` — plateforme de commerce social : boutique (produits, commandes, clients, pages de vente), finance (abonnements, transactions, portefeuille) et marketing.

**Documentation détaillée** (chargée à la demande selon la tâche) :

- `docs/backlog.md` — cas d'usage à faire, dans l'ordre, et celui en cours
- `docs/use-cases/` — une fiche par cas d'usage (métier, puis technique), validée avant le code
- `docs/domains.md` — modules backend, commandes et queries existantes
- `docs/glossaire.md` — termes métier et leur nom dans le code
- `docs/events.md` — événements de domaine/intégration et leurs subscribers
- `docs/migrations-history.md` — historique des migrations SQL
- `docs/checklists.md` — checklists pas-à-pas : nouveau module backend/frontend, socle `shared/`
- `docs/frontend.md` — structure et architecture du frontend (à rédiger)
- `docs/cahier-des-charges/` — spécifications fonctionnelles, source de `usecase-writer` (à y déposer)

**Maquettes de référence (Figma)** : `<URL_FIGMA>` (supprimer la règle de conformité ci-dessous si le projet n'a pas de maquette).

**Conformité à la maquette (obligatoire, tous modes)** : pour chaque module touché, vérifier que ce qui est fait (écrans, formulaires, tableaux, libellés, parcours) correspond à la maquette, et traiter les écarts : les corriger ou les soumettre au user. Le travail sur un module n'est pas terminé tant que cette vérification n'est pas faite et rapportée. Lecture de la maquette : connecteur Figma (authentification requise) et skill `figma:figma-design-to-code` avant `get_design_context`.

**Config Claude Code** (`.claude/`) :

- Skills (règles à charger avant d'écrire du code) : `backend-workflow` (le processus), `ddd`, `hexagonal`, `nest-stack`, `table-design`, `sql-query`, `tdd`, `security`, `clean-code`, `refactoring`.
- Agents, dans l'ordre où ils interviennent :
  | Agent                    | Rôle                                                                                                                       | Écrit du code                       | Modèle  |
  | ------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | -------- |
  | `usecase-writer`       | Écrit le use case métier d'après le cahier des charges : règles, exemples, scénarios, questions ; découpe les modules | non, la partie métier de la fiche   | opus 5.5 |
  | `backend-architecture` | Conçoit le cas d'usage : tables, routes, contrat, événements                                                             | non, la partie technique de la fiche | opus     |
  | `backend-builder`      | Écrit le cas d'usage en TDD (commande, agrégat, repository, migration, route)                                             | oui                                  | sonnet   |
  | `query-perf`           | Écrit les lectures, vérifie index et `EXPLAIN`                                                                          | oui                                  | sonnet   |
  | `backend-reviewer`     | Cherche bugs et écarts aux règles                                                                                         | non                                  | opus     |
  | `backend-security`     | Cherche les failles exploitables                                                                                            | non                                  | opus     |
- Frontend : **pas encore d'agent ni de skill dédié**. La session principale écrit le front en suivant la section « Architecture frontend ».
- Hooks : **aucun d'installé**. Rien ne bloque donc automatiquement l'écriture d'un `.env` ou d'une migration commitée : ces règles reposent sur la relecture.

---

## Orchestration — qui fait quoi	

**Règle d'or : un seul cas d'usage en cours.** Il est conçu, écrit, relu, sécurisé et clôturé avant de commencer le suivant. Toute demande backend suit le skill `backend-workflow`.

```
1 Cadrer ──► 2 Concevoir ──► 3 Écrire ─► 4 Lire ─► 5 Relire ─► 6 Sécuriser ─► 7 Clôturer
 usecase-     backend-        backend-    query-    backend-    backend-        docs, démo,
 writer       architecture    builder     perf      reviewer    security        commit proposé
   │               │             ▲                     │           │
   ▼               ▼             └──── constats ───────┴───────────┘
 accord du user  accord du user
```

- La session principale découpe, délègue, intègre et lance la suite complète. Elle ne délègue pas ce qui tient en quelques appels d'outils.
- Back et front d'une même fonctionnalité peuvent partir **en parallèle** dès que le contrat d'API est figé dans `packages/contracts` (schémas Zod partagés). Le contrat d'abord, puis les deux côtés.
- Les agents backend passent l'un après l'autre. Deux agents en parallèle (back et front) → worktrees isolés (`isolation: "worktree"`). Chaque agent ne lance que les tests des modules qu'il a touchés ; la session principale fusionne et lance la suite complète une seule fois.
- Chaque consigne donnée à un agent rappelle : le mode de la session, le périmètre exact (fichiers/modules), les règles « tous modes » ci-dessous, et ce que le rapport doit contenir.
- Un rapport d'agent n'est pas une preuve : la session principale relit le diff et relance les tests avant d'annoncer un résultat.

---

## Mode de travail — à demander au user en début de session

**Avant toute tâche de code, la session principale demande au user le mode de la session.** Le mode choisi vaut pour toute la session et est rappelé dans chaque consigne donnée à un agent.

| Mode                    | Revues                                                                                                                                                                                     | Tests                                                                                                                                                                                             | Code                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| **full** (strict) | Porte de revue complète. `backend-reviewer` systématique sur le back ; le front est relu par la session principale. `backend-security` dès que le périmètre critique est touché. | Tests des modules touchés pendant le travail, puis suite complète (`npm run check`) avant le commit final.                              | Standard                          |
| **light**         | **Sécurité seulement**, et uniquement sur le périmètre critique. Pas de `backend-reviewer`.                                                                                    | On teste **le code écrit** : `npm --prefix <app> test -- <chemin du module>`. Le rapport n'est rendu que tout vert. **La suite complète ne tourne qu'une fois, avant le commit final.** | Concis, priorité à l'avancement |

Intention du mode light : pas de revue inutile, revue seulement sur ce qui est critique pour la sécurité, priorité à la rapidité et à un code concis ; pas de tâches rallongées par des revues ou des suites globales relancées.

**Périmètre critique** : `backend-security` est obligatoire dans les 2 modes sur ce qui touche :

- authentification, session, CSRF, cookies ;
- mot de passe, invitation, activation de compte, réinitialisation ;
- autorisation : guards, décorateurs de permission, rôles ;
- isolation entre tenants (`tenantId` et ids de périmètre) ;
- routes publiques (`@Public()`) ;
- secrets et configuration de prod/preprod ;
- SQL sur les comptes et les droits ;
- données personnelles ;
- crédits, paiements, portefeuille ;
- canaux temps réel (WebSocket), webhooks entrants, upload de fichiers.

**Inchangé dans tous les modes** :

- TDD, avec le test rouge d'abord (skill `tdd`) ;
- les règles non négociables de ce fichier (tables, migrations, lectures, `TransactionalCommandBus`, domaine pur…) ;
- les tests des modules touchés verts avant commit ;
- la conformité à la maquette des modules touchés ;
- le guidage de l'utilisateur sur les écrans touchés (ci-dessous) ;
- le seed de démo des données affichées ;
- ne jamais annoncer un vert non obtenu.

**Guidage de l'utilisateur (obligatoire, tous modes)** — sur chaque écran créé ou modifié :

- chaque choix métier dont l'effet n'est pas évident (nature, mode, catégorie, option, statut) porte une aide courte sous le champ (`hint`, reliée par `aria-describedby`) qui dit ce que le choix implique et suit la valeur choisie ;
- les états vides, les refus et les blocages disent **pourquoi et quoi faire ensuite**, jamais un simple « Non disponible » ;
- textes courts, en langage métier, dans toutes les langues du projet ; une règle réglementaire qui explique un blocage est citée en clair.
  Le rapport dit quelles aides ont été ajoutées.

---

## Refonte UI/UX : modèle et skills

Quand le travail est une **refonte UI/UX** (nouveau design, écrans jugés trop simples, maquettes, pages vitrine) :

- **le modèle standard de la session suffit.** Le modèle le plus performant (paramètre `model` de l'outil Agent) n'est utilisé pour le front **que si le user le demande explicitement** ;
- charger les skills UI/UX avant d'écrire : `frontend-design:frontend-design` d'abord, puis selon le cas les skills Figma ;
- vérifier par captures ordinateur et mobile (390 px), les regarder et les faire évoluer jusqu'à un rendu soigné, sans débordement horizontal.
  Le contenu et le parcours validés ne changent pas sans accord : une refonte touche la présentation.

---

## Stack

| Couche         | Choix                                                                                                                           | Notes                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime        | **Node.js 24 LTS** (≥ 24.15) + **TypeScript 6**                                                                    | minimum exigé par la CLI NestJS 12 ; `.nvmrc` / `engines`, `node --env-file` en local                                                         |
| Dépôt | **un dossier autonome par application**, npm | `backend/` et `frontend/` ont chacun leur `package.json` et leur `package-lock.json` ; pas de `package.json` à la racine. Le partage de `packages/contracts` se décide au premier besoin |
| Backend        | **NestJS 12** (ESM), `@nestjs/cqrs`, `nestjs-cls` + `@nestjs-cls/transactional`                                     | validation **Standard Schema** native : `@Body({ schema })` **+ `StandardSchemaValidationPipe` global** (`backend/CLAUDE.md`, I.4) |
| Serveur HTTP   | **`NodeAdapter`** (`@nestjs/platform-node` ≥ 12.3), directement sur `node:http`                                    | ni Express ni Fastify : `@nestjs/platform-express` n'est pas installé                                                                             |
| Persistance    | **PostgreSQL 17** + **TypeORM 1.x** (`@nestjs/typeorm`, `pg`)                                                   | écriture : repositories via l'`EntityManager` de la transaction ; lecture : TypeORM sur une table, SQL pur dès 2 tables                          |
| Contrats       | `packages/contracts` : schémas **Zod 4** (≥ 4.2, requis pour l'OpenAPI natif) + types inférés                       | partagés API ↔ web, une seule source de vérité                                                                                                   |
| Frontend       | **React 19.2** + **Vite 8** (Rolldown) + TypeScript strict                                                          | React Compiler à activer dans `vite.config.ts` ; pas de `useMemo`/`useCallback` réflexe                                                      |
| État front    | **Redux Toolkit 2** (commandes) + **RTK Query** (lectures)                                                          | gateways injectés via `extraArgument`                                                                                                             |
| UI             | Tailwind CSS v4 + shadcn/ui (**Base UI**, `@base-ui/react`) + hugeicons (lucide-react en complément)                   | formulaires `react-hook-form` + `zod`                                                                                                            |
| Tests          | **Vitest** partout (projets unit / integration / e2e), Testing Library, MSW, **Testcontainers**, Stryker (mutation) | pas de Jest, pas de `vi.mock` de module                                                                                                            |
| Qualité       | oxlint + ESLint (règles React hooks/Compiler), Prettier, **dependency-cruiser** (`npm run arch`)                       | les règles d'architecture sont vérifiées par outil, pas seulement en revue                                                                        |
| Observabilité | `nestjs-pino` (JSON, redaction PII), `@nestjs/terminus`, OpenTelemetry                                                      | Terminus 12 : `indicator.up()` / `indicator.down()`, `HealthCheckError` n'est plus utilisé                                                    |

> NestJS et son écosystème vérifiés le 17/12/2026 sur docs.nestjs.com et npm : `@nestjs/core` 12.7 (12.0.0 publiée le 27/08/2026), `@nestjs/cqrs` 12.1, `@nestjs/swagger` 12.1, `@nestjs/config` 12.1, `@nestjs/platform-node` 12.7, `@nestjs/typeorm` 12.0, `typeorm` 1.1, `nestjs-cls` 7.1, `@nestjs-cls/transactional` 4.0, `@nestjs-cls/transactional-adapter-typeorm` 2.0. Le reste de la table date du 11/11/2026. À l'initialisation d'un projet, revérifier les API récentes (`@Body({ schema })`, option React Compiler du plugin Vite).
> Côté front, restent à installer au premier besoin : `react-hook-form`, Testing Library, MSW. Tests : `npm --prefix frontend test`.
> Un projet qui choisit une autre brique (Prisma, Drizzle, Fastify, TanStack Query…) adapte cette table **et** les skills concernés dans le même commit.

---

## Commandes

> Gestionnaire de paquets : **npm** partout, jamais pnpm ni yarn. `backend` et `frontend` sont autonomes. Les commandes ci-dessous se lancent depuis la racine du dépôt (utile aux agents) ; **celles données au user se lancent depuis `backend/`**, sans `--prefix` (`npm run start:dev`, `npm test`).

```bash
# Infrastructure locale (en premier)
docker compose -f backend/compose.yml up -d

npm --prefix backend install
npm --prefix backend run start:dev                                     # nest start --watch
npm --prefix backend run start:worker                                  # livre les événements ; start:dev doit tourner (il compile le code)
npm --prefix frontend run dev                             # vite

# Tests
npm --prefix backend test -- <chemin|motif>               # unit d'un module (rapide, sans Docker)
npm --prefix backend run test:int -- <chemin>             # intégration (Testcontainers, Docker requis)
npm --prefix backend run test:e2e -- <chemin>             # E2E HTTP (Testcontainers)
npm --prefix frontend test -- <chemin>
npm --prefix backend run check                        # tout en une fois, avant le commit final : typecheck, lint, arch, tables, puis tous les tests
npm --prefix backend run lint                         # seuls : typecheck, lint, arch (architecture), tables (7 colonnes)
npm --prefix <app> run mutation                           # Stryker, sur les règles sensibles

# Base de données
npm --prefix backend run db:generate -- <nom>             # compile puis typeorm migration:generate → nouvelle migration à relire
npm --prefix backend run db:check                         # échoue si une entité a changé sans migration
npm --prefix backend run db:migrate                       # typeorm migration:run
npm --prefix backend run db:seed                          # données de démo
```

Ports locaux : API `3100`, Vite `5173`, PostgreSQL `5440`, Mailpit `<p>` (3000 et 5432 sont déjà pris sur le poste). Publiés sur `127.0.0.1`, surchargeables dans `backend/.env`.

---

## ARCHITECTURE FRONTEND (`frontend`)

SPA Vite (pas de SSR).

```
frontend/src/
  app/
    config/            # env.ts, dependencies.ts (types), extra-argument.ts (DI des gateways)
    layouts/  providers/  router/
    store/             # create-store, root-reducer, api (RTK Query + gatewayQuery), create-app-thunk, hooks, listener
  infrastructure/http/ # HttpProvider (base des gateways), FetchHttpClient, interceptHttpException
  lib/i8n/             # config, lang/ (fr.ts, en.ts + un dossier par module)
  lib/theme/
  shared/              # exceptions/, errors/, hooks/, lib/, types/, utils/
  components/ui/       # shadcn/ui
  modules/<espace>/…/<module>/          # ex. modules/workspace/business/products
    models/  types/                     # entités et types du module
    gateway/read/  gateway/write/       # ports : <Module>ReadGateway.ts, <Module>WriteGateway.ts
    usecases/<cas>/                     # <Cas>Command.ts + <Cas>Response.ts ; + <Cas>Async.ts (thunk) pour une écriture
    slices/  routes/                    # slices : état client seulement (critères, sélection)
    infra/
      api/                              # <module>Api.ts : endpoints RTK Query (lectures)
      repo/read/  repo/write/           # Http<Module>ReadGateway.ts, Http<Module>WriteGateway.ts
      repo/api-routes/  repo/factory/   # URLs de l'API ; <Module>Factory.ts : toutes les conversions du module
      validators/                       # <Module>FormSchema.ts (Zod)
      loaders/  ui/
    tests/unit/
  modules/<espace>/config/              # dépendances et extraArgument de l'espace
```

- **Lectures : RTK Query uniquement**, jamais un thunk ni un slice qui recopie des données serveur. `api.injectEndpoints` par module, avec `queryFn: gatewayQuery((dependencies, arg) => …)` (`app/store/api.ts`) qui appelle le gateway injecté. Le loader de route précharge (`util.prefetch`), l'écran lit avec le hook. Modèle : `modules/workspace/business/products`.
- **Écritures** : thunks `createAppAsyncThunk` + `apiMiddleware`, qui invalident ensuite les tags concernés (`dispatch(api.util.invalidateTags([{ type: 'Product', id: 'LIST' }]))`).
- **Le front génère l'id de ce qu'il crée** : voir « Identifiants et affichage immédiat » ci-dessous.
- Tout nouveau type de tag se déclare dans `tagTypes` de `app/store/api.ts`.
- **Jamais** d'import d'un `Http*Gateway` hors des fichiers d'injection `modules/**/config/*ExtraArgument*.ts`, réunis dans `app/config/extra-argument.ts`.
- Routes paresseuses (`lazy: { Component }`) par module, préchargement au survol des liens principaux.
- Schémas de formulaire repris de `packages/contracts` : le front et l'API valident la même chose. Tant que ce paquet n'existe pas, le schéma vit dans `infra/validators/`.

### Identifiants et affichage immédiat (règle obligatoire)

**Pour tout `create` ou `save`, l'UUID est généré par le front** avec `generateUuid()` (`shared/utils/generateUuid.ts`, UUID v7), jamais avec `crypto.randomUUID()` ni la librairie `uuid` en direct. L'élément créé est reconstruit côté front et affiché tout de suite, sans attendre l'API.

```
toFormValues() ─► formulaire (id inclus) ─► toCreateCommand() ─► thunk ─┬─► fromCreateCommand() ─► cache RTK Query (affiché)
                                                                        └─► API ─┬─ succès : tag invalidé, liste relue
                                                                                 └─ échec  : undo(), élément retiré
```

**`<Module>Factory` est le seul endroit des conversions** ; ni composant, ni thunk, ni gateway ne convertit à la main :

| Méthode                                | Conversion                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `toFormValues(entity?)`               | entité → valeurs du formulaire ; sans entité, valeurs par défaut **et nouvel id** |
| `toCreateCommand(values)`             | valeurs validées → `Command`                                                            |
| `fromCreateCommand(command)`          | `Command` → entité provisoire à afficher                                               |
| `fromApi(dto)` / `fromApiList(dto)` | réponse de l'API → entité                                                                |

- L'id naît **à l'ouverture du formulaire**, pas à l'envoi : renvoyer le même formulaire après une coupure réseau garde le même id, donc ne crée pas de doublon.
- L'entité provisoire va dans le **cache RTK Query** (`updateQueryData`), jamais dans un slice, et seulement dans les listes où elle a sa place (page, filtres).
- Les champs décidés par le serveur (statut initial, dates) sont des valeurs provisoires, remplacées à la relecture.
- **Exception, id généré par le backend** quand la sécurité l'exige : compte utilisateur, session, jeton, invitation, réinitialisation, paiement, mouvement de portefeuille, journal d'audit. Dans ce cas, pas d'affichage immédiat : attendre la réponse. Au moindre doute, demander au user.
- Modèle : `usecases/create/CreateProductAsync.ts` et ses tests dans `modules/workspace/business/products`.

---

## ENVIRONNEMENT

- **API** : `@nestjs/config` + schéma Zod de toutes les variables (`ConfigModule.forRoot({ validationSchema })`, Standard Schema accepté nativement depuis la v12), validé au démarrage (fail-fast). `backend/.env.example` liste chaque variable avec un placeholder ; `.env` jamais commité.
- **Web** : `VITE_API_BASE_URL` (obligatoire, préfixe `/api/v1` compris ; en local `http://localhost:3100/api/v1`), `VITE_APP_NAME` (optionnelle). `frontend/.env.example` les liste ; copier vers `frontend/.env`, jamais commité. Toute variable `VITE_*` est **publique** (figée dans le bundle) : jamais de secret.
- Profils : `local`, `test`, `preprod`, `prod` (`NODE_ENV` + `APP_ENV`).

---

## NOUVEAU MODULE

Checklists complètes (backend, frontend, socle) : `docs/checklists.md`.

---

## POINTS DE VIGILANCE

- **Tests obligatoires après tout changement** : après toute création ou modification d'un handler, d'une query ou d'un cas d'usage, lancer les tests du module avant de valider. Lire le **nombre** de tests exécutés : « 0 test » est un faux vert.
- **Seed obligatoire** : tout nouveau module ou nouvelle donnée affichée livre ses données de démo (`backend/src/seed/`), droits des rôles compris. Un écran vide au démarrage faute de seed n'est pas terminé.
- **Gateways injectés** côté front : jamais importés dans un thunk, un slice ou un composant.
- **Redux Persist** : seuls les slices explicitement listés en `whitelist` sont persistés (`app/store/create-store.ts`, vide par défaut) ; le cache RTK Query ne l'est jamais. Changer la forme d'un slice persisté = incrémenter `version` et ajouter une migration.
- **Contrats partagés** : un changement de schéma dans `packages/contracts` se répercute sur l'API, le web et l'OpenAPI dans le même commit.
