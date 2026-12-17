# Checklists

L'ordre des gestes. Les règles sont dans les `CLAUDE.md` et les skills.

## 1. Socle backend (une fois)

**Dépôt**
- [ ] `backend` autonome (son `package.json`, son `package-lock.json`, son `.gitignore`), npm, Node 24.
- [ ] Scripts de `backend/package.json` : `dev`, `test`, `lint`, `typecheck`, `arch`.
- [ ] `backend/.dependency-cruiser.cjs`, copié de `.claude/skills/hexagonal/templates/dependency-cruiser.cjs`.
- [ ] `packages/contracts` : schémas Zod 4 et types inférés.
- [ ] `backend/compose.yml` : PostgreSQL 17 (Mailpit au premier e-mail), ports publiés sur `127.0.0.1`.
- [ ] `.gitignore` : `.env`, `.worktrees/`, `.claude/settings.local.json`.

**Backend** (skill `nest-stack`)
- [ ] Projet NestJS en ESM, TypeScript strict, `@nestjs/platform-node`, sans Express.
- [ ] Configuration validée par Zod au démarrage, `.env.example`.
- [ ] `data-source.ts`, `READ_DB`, scripts `db:generate`, `db:check`, `db:migrate`, `db:seed` ; `synchronize: false`.
- [ ] `nestjs-cls` et transaction TypeORM.
- [ ] `shared/domain` : `AggregateRoot`, événements, erreurs, ports `Clock` et `IdGenerator`.
- [ ] `TransactionalCommandBus`, `DomainEventDispatcher`.
- [ ] Tables `outbox` et `processed_events`, relais, `worker.ts`.
- [ ] Validation globale, `DomainExceptionFilter`, `ErrorResponse`.
- [ ] Guards fermés par défaut, `@Public()`, `@RequiresPermission()`, `@CurrentActor()`, limite de débit.
- [ ] `main.ts` : logs masqués, helmet, CORS, contrôle de santé, OpenAPI hors prod.
- [ ] Vitest `unit`, `integration`, `e2e` avec Testcontainers ; fakes `FixedClock`, `SequentialIdGenerator`, `InMemoryOutbox`.
- [ ] Test de garde : toute route a une permission ou `@Public()`.

**Preuves** : un corps invalide rend 400, une erreur annule la transaction, un événement rejoué n'a qu'un effet.

## 2. Nouveau cas d'usage backend

Suivre le skill `backend-workflow`. Pour l'écriture, dans l'ordre :

1. [ ] Fiche `docs/use-cases/UC-xxx.md` validée (parties métier et technique), termes dans `docs/glossaire.md`.
2. [ ] Contrat dans `packages/contracts`.
3. [ ] Domaine, une règle à la fois, test rouge d'abord.
4. [ ] `command`, `response`, `handler`.
5. [ ] Tables (7 colonnes au plus), mapper, repository, migration relue, test d'intégration.
6. [ ] Mapper HTTP, contrôleur, permission, OpenAPI.
7. [ ] E2E : succès, 400, 403, 404 autre tenant, 409.
8. [ ] Lectures : `query-perf`.
9. [ ] Seed et droits des rôles.
10. [ ] `check-tables.mjs`, `arch`, `typecheck`, `lint` verts ; docs à jour.

## 3. Nouveau module frontend

1. [ ] Contrat lu dans `packages/contracts`.
2. [ ] `models/`, `types/`, ports `gateway/read` et `gateway/write`.
3. [ ] `<Module>Factory` : toutes les conversions.
4. [ ] Gateways HTTP, injectés dans `config/`.
5. [ ] Lectures en RTK Query (`infra/api`), tag déclaré.
6. [ ] Écritures en thunk : id généré par le front, affichage immédiat, annulation si l'API échoue.
7. [ ] Écrans, formulaires, aides, états vides et erreurs.
8. [ ] Traductions, routes paresseuses, captures ordinateur et 390 px.
9. [ ] Tests, lint et build verts.
