# CLAUDE.md — backend

Architecture et règles du backend NestJS. Les règles communes (mode de travail, orchestration, stack, commandes, environnement) sont dans le `CLAUDE.md` de la racine et s'appliquent aussi ici. **Processus de travail : skill `backend-workflow`**, un seul cas d'usage à la fois. Tous les chemins sont relatifs à la racine du dépôt. Les `<…>` restants sont à compléter.

---

## I. ARCHITECTURE BACKEND (`backend/`)

### I.1. Découpage hexagonal par module

```
backend/src/
  main.ts                      # bootstrap NodeAdapter (I.4) : pino, helmet, CORS allowlist, shutdown hooks, OpenAPI hors prod
  app.module.ts                # CqrsModule.forRoot(), ClsModule + ClsPluginTransactional, APP_PIPE, APP_FILTER, APP_GUARD
  shared/                      # socle transverse (voir I.5)
  modules/<module>/
    domain/                    # agrégats, VO, événements, erreurs, ports (interfaces de repository)
    application/
      commands/<use-case>/     # <use-case>.command.ts + <use-case>.response.ts + <use-case>.handler.ts
      queries/<use-case>/      # <use-case>.query.ts + .read-model.ts + .reader.ts (port) + .handler.ts
      subscribers/             # réactions aux événements, délèguent à un handler
    infrastructure/
      persistence/             # <x>.orm-entity.ts, <x>.orm-mapper.ts, typeorm-<x>.repository.ts
        readers/               # lectures : typeorm-<use-case>.reader.ts ou sql-<use-case>.reader.ts
      providers/               # adapters des fournisseurs externes (Outstand, WhatsApp, paiement)
      http/                    # <x>.controller.ts (schémas d'entrée venant de packages/contracts)
        mappers/               # <use-case>.mapper.ts : requête HTTP → Command / Query
      <module>.module.ts       # câblage Nest : providers, tokens de ports
    tests/
      unit/  integration/  e2e/  builders/  fakes/   # fakes = repositories in-memory
```

Règles de dépendance (vérifiées par `npm run arch`) :

- `domain/` n'importe **rien** d'autre que `shared/domain` : ni `@nestjs/*`, ni `typeorm`, ni `application/`, ni `infrastructure/`.
- `application/` importe `domain/`, `shared/` et les décorateurs Nest de DI/CQRS (`@nestjs/common`, `@nestjs/cqrs`) ; jamais `typeorm`, SQL, HTTP ou broker, y compris dans un QueryHandler : il passe par son port de lecture. Une `Command`, une `Response` ou un handler ne connaît donc ni la requête HTTP, ni le mapper.
- `infrastructure/` importe tout le reste. Un module n'importe jamais l'`infrastructure/` d'un autre module, sauf son `<module>.module.ts` pour le câblage Nest.

Modèle à suivre pour un nouveau module : le premier module complet du projet, nommé dans `docs/domains.md` (skill `ddd`).

### I.2. CQRS

#### A. Commandes (écriture)

Un cas d'usage d'écriture = **un dossier, trois fichiers** : la `Command` (entrée), la `Response` (sortie), le `Handler` (orchestration). Le mapper, lui, vit côté HTTP.

| Pièce                | Fichier                                                    | Rôle                                                      |
| --------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- |
| `<UseCase>Command`  | `application/commands/<use-case>/<use-case>.command.ts`  | données d'entrée du cas d'usage, immuables               |
| `<UseCase>Response` | `application/commands/<use-case>/<use-case>.response.ts` | résultat du cas d'usage, immuable                         |
| `<UseCase>Handler`  | `application/commands/<use-case>/<use-case>.handler.ts`  | orchestre, **construit et retourne la `Response`** |
| `<UseCase>Mapper`   | `infrastructure/http/mappers/<use-case>.mapper.ts`       | transforme la requête HTTP en `Command`                 |

```
requête HTTP ─► Controller ─► Mapper.toCommand() ─► TransactionalCommandBus ─► Handler ─► Response ─► client
```

```ts
// application/commands/activate-subscription/activate-subscription.command.ts
export class ActivateSubscriptionCommand extends Command<ActivateSubscriptionResponse> {
  constructor(
    readonly tenantId: string,
    readonly actorId: string,
    readonly subscriptionId: string,
    readonly startsOn: string,
  ) { super(); }
}

// application/commands/activate-subscription/activate-subscription.response.ts
export class ActivateSubscriptionResponse {
  readonly status: string = 'OK';
  readonly message: string;
  readonly isActivated: boolean;
  readonly subscriptionId: string;

  constructor(subscriptionId: string) {
    this.subscriptionId = subscriptionId;
    this.isActivated = true;
    this.message = 'Abonnement activé.';
  }
}

// application/commands/activate-subscription/activate-subscription.handler.ts
@CommandHandler(ActivateSubscriptionCommand)
export class ActivateSubscriptionHandler implements ICommandHandler<ActivateSubscriptionCommand> {
  constructor(@Inject(SUBSCRIPTION_REPOSITORY) private readonly subscriptions: SubscriptionRepository) {}

  async execute(command: ActivateSubscriptionCommand): Promise<ActivateSubscriptionResponse> {
    const subscription = await this.subscriptions.getOfTenant(command.tenantId, command.subscriptionId);
    subscription.activate(command.actorId, command.startsOn);   // règle métier dans l'agrégat
    await this.subscriptions.save(subscription);                // persiste + dispatch des événements
    return new ActivateSubscriptionResponse(subscription.id);   // la réponse naît ici, pas dans le contrôleur
  }
}
```

- **Command** : étend `Command<XResponse>` (`@nestjs/cqrs`), ce qui type `execute()` en `Promise<XResponse>`, sans cast. Uniquement des données, aucune méthode `fromRequest`.
- **Response** : construite **uniquement par le handler**. Elle porte `status`, `message`, `is<Fait>` (`isCreated`, `isUpdated`, `isActivated`…) et les identifiants utiles ; jamais un agrégat ni une ligne de table. Une erreur ne se retourne pas avec `is<Fait> = false` : elle est levée (I.4).
- **Handler** : **orchestre** (charger, appeler l'agrégat ou un service de domaine, sauver, retourner la `Response`). Aucune règle métier, aucune transaction ouverte à la main, aucun `try/catch` d'erreur système.
- Si le front partage le type, la `Response` `implements` le type inféré du schéma de `packages/contracts` : un écart casse la compilation.

#### B. Queries (lecture)

```
application/queries/<use-case>/
  ├─ <use-case>.query.ts         # extends Query<ReadModel>
  ├─ <use-case>.read-model.ts    # classe readonly (implements le type inféré de packages/contracts si partagé)
  ├─ <use-case>.reader.ts        # port de lecture : interface + token
  └─ <use-case>.handler.ts       # @QueryHandler : appelle le port, retourne le read model
infrastructure/persistence/readers/
  └─ typeorm-<use-case>.reader.ts   ou   sql-<use-case>.reader.ts
```

**TypeORM ou SQL pur : c'est le nombre de tables lues qui décide.**

| La query lit… | Implémentation du port |
|---|---|
| **une seule table** | **TypeORM** : `readDb.getRepository(XOrmEntity).find({ select, where: { tenantId }, … })` |
| **2 tables ou plus** (jointure, sous-requête, statut courant) | **SQL pur** paramétré : `` readDb.sql`…` `` |

`relations`, `leftJoinAndSelect` ou deux `find` assemblés en JavaScript sont des jointures : SQL pur. Détail et exemples : skill `sql-query`.

Même principe que pour une commande : le contrôleur appelle `XMapper.toQuery(...)`, passe la query au `QueryBus`, et c'est le **handler qui retourne le read model**.

##### Règles obligatoires des lectures

1. **Tenant et projection** — `tenant_id` filtré dès l'entrée, dans chaque `where`, chaque CTE et chaque jointure ; colonnes listées, jamais `SELECT *`. Jamais un repository d'agrégat.
   En **SQL pur**, chaque `${valeur}` du template `` readDb.sql`…` `` devient un paramètre `$n`. **Piège** : `${() => 'texte'}` (une fonction) injecte le texte **sans échappement**, donc jamais avec une valeur venue de l'extérieur ; un tri dynamique passe par une liste blanche de colonnes. Jamais de concaténation dans `.query()`.
2. **Read models immuables** — `readonly` partout, objets simples ; jamais une `OrmEntity` ni un agrégat en sortie. Le SQL renvoie des `numeric` et `bigint` sous forme de **chaînes** : les convertir explicitement.
3. **Tests E2E uniquement** — une query se teste par un test E2E HTTP (Testcontainers), écrit **avant** la requête. Pas d'unit ni d'intégration pour une query.
4. **Rapport d'analyse obligatoire** — après chaque création ou modification (pour une lecture TypeORM d'une seule table : le choix et les index suffisent) :
   - structure de la requête (CTE, JOIN, filtres) ;
   - problèmes de performance (scans globaux, N+1, agrégation en JS en O(n²), données en dur, incohérences projet) ;
   - **vérification réelle des index** (`pg_indexes` + `EXPLAIN (ANALYZE, BUFFERS)` sur la vraie base) : tableau colonne | index existant (oui/non) | recommandation ;
   - récapitulatif priorisé 🔴 Critique / 🟡 Important / 🟠 Mineur avec l'impact attendu.
     Présenté **même si les corrections sont déjà appliquées**. Jamais d'index « estimé ».

```ts
// ❌ interpolation brute
readDb.query(`SELECT … WHERE tenant_id = '${tenantId}'`);
readDb.sql`SELECT … ORDER BY ${() => sort}`;          // sort vient de la requête HTTP

// ✅ paramètres liés
readDb.sql<ProductRow[]>`SELECT … WHERE tenant_id = ${tenantId} AND id = ANY(${ids})`;

// ❌ CTE non filtrée
WITH totals AS (SELECT account_id, sum(amount) FROM entries GROUP BY account_id) …
// ✅ CTE filtrée à l'entrée
WITH totals AS (SELECT account_id, sum(amount) FROM entries WHERE tenant_id = ${tenantId} GROUP BY account_id) …
```

#### C. `TransactionalCommandBus` — la seule porte d'entrée des écritures

Équivalent d'un décorateur transactionnel : enveloppe toute commande dans **une transaction + dispatch des événements**.

```ts
// infrastructure/http/mappers/activate-subscription.mapper.ts
export class ActivateSubscriptionMapper {
  static toCommand(
    subscriptionId: string,
    body: ActivateSubscriptionRequest,   // z.infer<typeof ActivateSubscriptionSchema>
    actor: Actor,
  ): ActivateSubscriptionCommand {
    return new ActivateSubscriptionCommand(actor.tenantId, actor.userId, subscriptionId, body.startsOn);
  }
}

// infrastructure/http/subscriptions.controller.ts
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly commands: TransactionalCommandBus) {}

  @Post(':id/activation')
  @RequiresPermission('subscriptions:write')
  activate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: ActivateSubscriptionSchema }) body: ActivateSubscriptionRequest,
    @CurrentActor() actor: Actor,
  ): Promise<ActivateSubscriptionResponse> {
    return this.commands.execute(ActivateSubscriptionMapper.toCommand(id, body, actor));
  }
}
```

**Règles du contrôleur et du mapper :**

- Une méthode de contrôleur tient en **une instruction** : `return this.commands.execute(XMapper.toCommand(...))`. Elle relaie la `Response` du handler telle quelle : ni `new XCommand(...)`, ni `new XResponse(...)`, ni objet `{ … }` fabriqué sur place.
- Le mapper est une fonction statique pure : pas d'injection, pas d'I/O, pas de règle métier. Il renomme, convertit et assemble paramètres de route, corps validé et acteur.
- `tenantId` et `actorId` viennent toujours de l'`Actor` (session), jamais du corps de la requête.
- Un consumer ou une tâche planifiée passe aussi par `TransactionalCommandBus`, avec son propre mapper (message → `Command`) placé à côté de l'adapter.

**Cycle de vie :**

1. `TransactionalCommandBus.execute` ouvre la transaction (`TransactionHost.withTransaction`, propagée par AsyncLocalStorage via `nestjs-cls`, adapter `TransactionalAdapterTypeOrm`), puis délègue au `CommandBus`. Les repositories écrivent **uniquement** via `txHost.tx` (l'`EntityManager` de la transaction) : un `@InjectRepository()` ou un `DataSource` injecté écrit **hors transaction**, sans erreur visible.
2. Le handler s'exécute et prépare sa `Response` ; l'agrégat **enregistre** ses événements (`this.record(...)`).
3. `repository.save()` persiste puis remet les événements au `DomainEventDispatcher` :
   - `IntegrationEvent` → ligne dans la table `outbox`, **dans la transaction** ;
   - `DomainEvent` → subscribers synchrones, dans la transaction (un échec annule tout). **Pas encore écrit** : à ajouter au dispatcher au premier cas d'usage qui l'exige.
4. **Commit.** Il n'y a pas de file `afterCommit` : le worker regarde l'outbox chaque seconde. On en ajoutera une avec le temps réel (I.9), pas avant.
5. Le worker (`OutboxRelay`) livre chaque événement aux consumers (I.6) ; un échec est réessayé de plus en plus tard.
6. La `Response` du handler est renvoyée au contrôleur, donc **après** le commit.

Interdits : un contrôleur qui injecte `CommandBus` brut ou un handler ; une `Command` ou une `Response` construite dans un contrôleur ; `dataSource.transaction()` ou un `QueryRunner` ouvert dans un handler ; un événement publié par le handler à la place de l'agrégat ; l'`EventBus` de `@nestjs/cqrs` pour un `DomainEvent` (il n'attend pas les handlers, et leurs erreurs sont loggées sans annuler la transaction : d'où notre `DomainEventDispatcher`).

### I.3. Événements de domaine et d'intégration

```
DomainEvent (interface, shared/domain)       — synchrone, même transaction
  └─ IntegrationEvent (marqueur + `type`)    — post-commit via outbox, livré au moins une fois
```

```ts
// application/subscribers/when-subscription-activated.ts
@Injectable()
export class WhenSubscriptionActivated implements DomainEventSubscriber<SubscriptionActivated> {
  readonly subscribesTo = SubscriptionActivated;
  constructor(private readonly openInvoice: OpenFirstInvoiceHandler) {}
  handle(e: SubscriptionActivated) {
    return this.openInvoice.execute(new OpenFirstInvoiceCommand(e.tenantId, e.subscriptionId));
  }
}
```

- Un subscriber vit dans `application/subscribers/`, reçoit le **handler cible injecté** et lui délègue, sans logique métier. Il est découvert au démarrage (`DiscoveryModule` / `DiscoveryService` de `@nestjs/core`) : pas d'enregistrement manuel. La découverte se fait dans `onApplicationBootstrap` : NestJS 12 appelle les hooks par niveau de hiérarchie, ne pas dépendre de l'ordre des `onModuleInit`.
- Événement = **fait métier au passé** (`SubscriptionActivated`), jamais `*Created/*Updated/*Saved`.
- Consommateur d'`IntegrationEvent` **idempotent** : table `processed_events (consumer, event_id)` en contrainte d'unicité, insérée dans la même transaction que l'effet.
- Le `type` d'un `IntegrationEvent` est un contrat (stocké dans l'outbox, clé de routage) : il ne se renomme pas.

Tableau des événements et de leurs subscribers : `docs/events.md`.

### I.4. Couche HTTP

**Serveur : `NodeAdapter`** (`@nestjs/platform-node`), qui tourne directement sur `node:http`. NestJS démarre Express par défaut : l'adapter se passe explicitement, dans `main.ts` **et dans les tests E2E**.

```ts
// main.ts
const app = await NestFactory.create<NestNodeApplication>(
  AppModule,
  new NodeAdapter({ trustProxy: 'loopback' }),   // adresses de nos proxys seulement, jamais true
  { bufferLogs: true },
);
app.use(helmet());
app.setGlobalPrefix('api/v1');
app.enableCors({ origin: allowedOrigins, credentials: true });
app.enableShutdownHooks();
app.getHttpServer().keepAliveTimeout = 72_000;    // plus long que celui du proxy, sinon 502
await app.listen(port);
```

- `helmet`, `cookie-parser`, `compression` et `passport` fonctionnent tels quels. Types : `NodeRequest` / `NodeResponse`. Upload : `FileInterceptor` et `MulterModule` viennent de `@nestjs/platform-node`.
- Différences avec Express : chemins **sensibles à la casse**, route choisie par précision et non par ordre de déclaration, paramètre de route de 100 caractères maximum, texte renvoyé en `text/plain`, pas d'`ETag` automatique, corps limité à 100 ko par défaut.
- La query string est lue à plat et en **chaînes** : `z.coerce.number()` pour `page` et `limit`.
- Interdits : `@nestjs/platform-express`, les types `Request` / `Response` d'`express`, et `@Res()` dans un contrôleur (la réponse vient du handler).
- Préfixe global `/api/v1` (cahier des charges §7). OpenAPI : `@nestjs/swagger`, servi sur `/api/docs` **hors prod** :

  - entrées : déduites des schémas Zod passés aux décorateurs (conversion native avec Zod ≥ 4.2, sinon `standardSchemaConverter`) ;
  - sorties : le plugin CLI lit les classes `Response` et read models, à condition de déclarer leurs suffixes dans `nest-cli.json` : `"dtoFileNameSuffix": [".dto.ts", ".response.ts", ".read-model.ts"]`. Leurs champs sont des propriétés déclarées (pas une `interface`, pas un `type`).
- Contrôleur mince : reçoit les entrées validées et l'acteur, les confie au **mapper** qui construit la commande/query, appelle `TransactionalCommandBus` / `QueryBus` et relaie le résultat. Aucune logique métier, aucune construction de réponse (I.2.C).
- **Validation** : schémas Zod de `packages/contracts` passés aux décorateurs (`@Body({ schema: CreateXSchema })`, `@Query({ schema: ListXSchema })`), déclarés avec `z.strictObject` (clé inconnue = refus ; `z.object` la retire en silence). Les ids de route passent par `ParseUUIDPipe`.
- **Le décorateur seul ne valide rien** : il attache le schéma en métadonnée. La validation exige le pipe global, enregistré une fois dans `app.module.ts` :

```ts
{
  provide: APP_PIPE,
  useFactory: () => new StandardSchemaValidationPipe({   // @nestjs/common
    exceptionFactory: (issues) => new InvalidInputException(issues),   // → 400 + errors par champ
  }),
}
```

  Un paramètre sans `schema` traverse ce pipe **sans contrôle** : tout `@Body()` et `@Query()` déclare le sien.

- **Réponse en succès** : le corps JSON **est** la `Response` (ou le read model) retournée par le handler, sans enveloppe `data` ni intercepteur qui la réécrit.
- **Réponse en erreur** : `ErrorResponse` (`shared/infrastructure/http`) — `{ status: 'ERROR', message, code, errors? }`, posée par le filtre global, jamais par un handler ou un contrôleur.

**Convention d'erreur** (filtre global `DomainExceptionFilter`) :

| Cas                                              | Levée par                                                   | HTTP                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------ | -------------------------------------------------------------------- |
| Entrée invalide                                 | `StandardSchemaValidationPipe` (`InvalidInputException`) | 400 + `errors` par champ                                           |
| Non authentifié / session expirée              | `AuthGuard`                                                | 401                                                                  |
| Droit insuffisant                                | `PermissionsGuard`                                         | 403                                                                  |
| Ressource absente **ou d'un autre tenant** | `NotFoundError` / `ScopeViolationError`                  | 404 (ne révèle pas l'existence)                                    |
| Conflit (unicité, verrou optimiste)             | `ConflictError`                                            | 409                                                                  |
| Règle métier refusée                          | `BusinessRuleViolation` (et sous-classes nommées)         | 422 + `code` stable + `message` lisible                          |
| Inattendu                                        | tout le reste                                                | 500, seul cas loggé en `error`, aucun détail technique au client |

Les erreurs métier vivent dans `domain/errors` et n'héritent **jamais** de `HttpException` : le mapping HTTP est l'affaire du filtre.

### I.5. Socle partagé (`backend/src/shared/`)

| Dossier                      | Contenu                                                                                                                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain/`                  | `AggregateRoot` (`record`, `pullEvents`, `isNew`), `DomainEvent`, `IntegrationEvent`, erreurs de base, VO transverses (`Id`, `Money`, `Period`) — uniquement s'ils servent ≥ 3 modules                                                                 |
| `application/`             | `TransactionalCommandBus`, `DomainEventSubscriber`, `Clock` (port), `IdGenerator` (port)                                                                                                                                                                           |
| `infrastructure/database/` | `data-source-options.ts` (options partagées), `data-source.ts` (CLI seulement), `migrations/`, `TypeOrmModule`, token `READ_DB` (`DataSource` de lecture, réplica possible), `ClsPluginTransactional` + `TransactionalAdapterTypeOrm({ dataSourceToken: getDataSourceToken() })` |
| `infrastructure/events/`   | `DomainEventDispatcher`, `OutboxRepository`, `OutboxRelay`, `ProcessedEvents`                                                                                                                                                                                      |
| `infrastructure/security/` | `AuthGuard` (deny-by-default), `@Public()`, `PermissionsGuard`, `@RequiresPermission()`, `@CurrentActor()`, contexte CLS (tenant, user, requestId)                                                                                                               |
| `infrastructure/http/`     | `StandardSchemaValidationPipe` configuré, `InvalidInputException`, `ErrorResponse`, `DomainExceptionFilter`                                                                                                                                                       |
| `infrastructure/config/`   | `ConfigModule` validé par schéma Zod au démarrage (fail-fast)                                                                                                                                                                                                         |
| `infrastructure/realtime/` | `UserRealtimePublisher` (port) + adapter WebSocket                                                                                                                                                                                                                       |

Création pas à pas du socle : `docs/checklists.md` § Socle.

**Suppression logique** (si le projet en fait) : colonne `deleted_at`, filtre `deleted_at IS NULL` **explicite** dans chaque requête et index partiel `WHERE deleted_at IS NULL`. Un contrôle « identifiant déjà utilisé » inclut les lignes supprimées.

**Verrou optimiste** : colonne `version` sur chaque racine d'agrégat ; `UPDATE … WHERE id = $1 AND version = $2`, 0 ligne → `ConcurrencyConflictError` (409). C'est une colonne entière ordinaire : `@VersionColumn` incrémente mais **ne détecte pas** le conflit (code en I.8).

**Horloge et identifiants** : jamais `new Date()` ni `randomUUID()` dans le domaine ou un handler — ports `Clock` et `IdGenerator` (UUID v7, triables) injectés.

**Qui génère l'id :**

| Cas                                                                                                                    | Généré par                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `create` / `save` demandé par un écran                                                                           | **le front** ; l'id arrive dans le corps de la requête et passe dans la `Command` via le mapper |
| Cas sensibles : compte utilisateur, session, invitation, réinitialisation, paiement, mouvement de portefeuille, audit | **le backend**, par `IdGenerator` ; un id envoyé par le client est refusé (`z.strictObject`) |
| Entité née d'un subscriber, d'un consumer ou d'une tâche, événement d'outbox                                      | **le backend**, par `IdGenerator`                                                                |

Un id venu du front est une donnée non fiable :

- il est validé par le schéma (`id: z.uuid()`) ;
- une création fait un **`INSERT` strict** avec `insert()`. **Jamais `save()` ni `upsert()` de TypeORM** : si l'id existe déjà, `save()` met la ligne à jour, donc un client pourrait écraser celle d'un autre tenant (vérifié). Id déjà pris → `ConflictError` (409), sans dire à qui il appartient ;
- un `save` qui met à jour charge d'abord l'agrégat par `tenantId` + `id` ;
- connaître un id ne donne aucun droit, et un UUID v7 n'est pas un secret : un jeton se génère avec `crypto.randomBytes`, derrière un port.

### I.6. Messagerie et tâches

- Publication post-commit **uniquement via l'outbox** (garantie at-least-once). **PostgreSQL seul au démarrage** : un worker (`worker.ts`, même `AppModule` sans HTTP) lit la table `outbox` et appelle les consumers. Ni RabbitMQ, ni Redis ; on en ajoute seulement si la charge mesurée l'exige. En test, bus en mémoire qui enregistre les événements.
- **Consumer** : classe qui étend `IntegrationEventConsumer` (`shared/application`), avec `name` (unique, ne se renomme pas) et `consumes` (le `type`). Elle est découverte au démarrage. `handle(message)` valide `payload` dans son mapper, puis passe la `Command` au `TransactionalCommandBus`, qui rejoint la transaction ouverte par le relais.
- **Livraison** : le relais réserve un événement en programmant déjà son prochain essai (30 s, 1 min, 2 min…), puis le supprime de l'`outbox` une fois tous ses consumers passés. Après 10 essais (environ 4 h), il reste dans la table avec `attempts = 10` : c'est un échec à traiter à la main. L'ordre de livraison n'est **pas garanti**.
- Tâches planifiées : `@nestjs/schedule`, dans le worker. Une tâche est idempotente et rejouable.
- Webhook entrant : signature vérifiée sur le **corps brut**, ligne dans la table `webhook_inbox` (id d'événement unique), réponse immédiate, traitement ensuite par le worker.
- Types d'événements : `<contexte>.<fait>` (ex. `billing.invoice_issued`), listées dans `docs/events.md`.

### I.7. Tests backend

| Niveau       | Dossier / suffixe                   | Dépendances                                                        | Ce qu'il prouve                          |
| ------------ | ----------------------------------- | ------------------------------------------------------------------- | ---------------------------------------- |
| Unit         | `tests/unit/*.test.ts`            | aucune I/O, repositories in-memory (`tests/fakes/`)               | les règles métier du cas d'usage       |
| Intégration | `tests/integration/*.int.test.ts` | **Testcontainers** (PostgreSQL)                              | le branchement d'un adapter réel        |
| E2E          | `tests/e2e/*.e2e.test.ts`         | app Nest complète + Testcontainers, requêtes par `app.inject()` | un parcours métier HTTP de bout en bout |

- Vitest avec des **projects** (`unit`, `integration`, `e2e`) dans un seul `vitest.config.ts` ; transformation des décorateurs par le pipeline Vitest du projet (OXC ou SWC, metadata activée).
- Unit : `new Handler(new InMemoryXRepository(...), fixedClock)` — pas de `Test.createTestingModule`, pas de mock framework. Le test passe une `Command` et vérifie la `Response` et l'état obtenu.
- Mapper : couvert par le test E2E de la route ; un test unitaire seulement s'il fait une vraie conversion (date, montant, unité).
- E2E : `moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter())`, puis `app.init()` et `app.inject({ method, url, payload })`, sans port ouvert. Sans l'adapter, Nest cherche Express et le test échoue.
- Intégration/E2E : un PostgreSQL Testcontainers par lancement (`test/database/`), une base modèle créée par les **vraies migrations**, et une copie par fichier de test. Ni `.env` ni base locale ne sont utilisés. `migrations.int.test.ts` échoue si une entité a changé sans migration.
- **Un test = une règle métier** (skill `tdd`), nommé en langage métier, jamais `XxxHandler.test.ts`.

### I.8. Base de données (tables, TypeORM, migrations)

**Construction des tables** (skill `table-design`, à charger avant de créer une table)

1. **7 colonnes maximum par table**, tout compris (`id`, `tenant_id`, `version`, dates, clés étrangères). Au-delà, découper par sujet en tables 1-1 (`products`, `product_prices`, `product_stocks`) : même agrégat, même repository, même transaction.
2. **Un objet à plusieurs statuts n'a pas de colonne `status`.** Deux tables de plus :

| Table | Contient uniquement | Exemple |
|---|---|---|
| `<x>_states` | les **intentions** : étape demandée, par qui, quand | « payer la commande », demandé par le client |
| `<x>_completed_steps` | les **étapes terminées**, confirmées ou rejetées, avec leurs informations | « payée », confirmée par le fournisseur de paiement |

   Les deux sont en `INSERT` seul : aucune ligne modifiée ni supprimée. Une intention ne se termine qu'une fois (`state_id` est la clé primaire des étapes terminées). Le statut courant se **déduit** de la dernière étape confirmée. Intention sans étape terminée = en attente. Les transitions permises sont vérifiées par l'agrégat.
3. `tenant_id` sur chaque table métier et clés étrangères composées `(tenant_id, x_id)` ; montants en entier (`price_minor`) ; dates en `timestamptz`.
4. Contrôle automatique, vert avant tout commit : `node .claude/skills/table-design/scripts/check-tables.mjs backend/src`.

**L'agrégat n'est pas l'entité TypeORM.** `domain/` ignore TypeORM ; `<x>.orm-entity.ts` décrit la table ; `<x>.orm-mapper.ts` convertit (`toDomain`, `toRow`).

```ts
// infrastructure/persistence/typeorm-subscription.repository.ts
@Injectable()
export class TypeOrmSubscriptionRepository implements SubscriptionRepository {
  constructor(
    private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    private readonly events: DomainEventDispatcher,
  ) {}

  async save(subscription: Subscription): Promise<void> {
    const rows = this.txHost.tx.getRepository(SubscriptionOrmEntity);
    const row = SubscriptionOrmMapper.toRow(subscription);

    if (subscription.isNew) {
      await rows.insert({ ...row, version: 1 });          // id déjà pris → erreur 23505 → ConflictError
    } else {
      const { affected } = await rows.update(
        { id: row.id, tenantId: row.tenantId, version: row.version },
        { ...row, version: row.version + 1 },
      );
      if (affected !== 1) throw new ConcurrencyConflictError();
    }
    await this.events.dispatch(subscription.pullEvents());
  }
}
```

- Le `save()` du **port** est le nôtre ; à l'intérieur, uniquement `insert()` ou `update()`. Le code PostgreSQL `23505` (unicité) est traduit en `ConflictError` dans le repository.
- Entités : `@PrimaryColumn({ type: 'uuid' })`, jamais `@PrimaryGeneratedColumn` (l'id vient du front ou d'`IdGenerator`) ; **type SQL explicite sur chaque colonne** ; noms de colonnes en `snake_case` (`name: 'tenant_id'`).
- Une relation TypeORM ne sort jamais d'un agrégat : vers un autre agrégat ou module, on garde son id. Pas de `eager`, pas de relation `lazy`.
- Pas de logique dans TypeORM : ni `@BeforeInsert`, ni `@EventSubscriber` ; les réactions passent par les événements de domaine.
- `synchronize: false` **partout**, local et tests compris.

**Migrations**

- Générées à partir des `*.orm-entity.ts`, **relues**, et rangées dans `backend/src/shared/infrastructure/database/migrations/`. La CLI lit le code **compilé**, ce qui évite `ts-node` en ESM :

```bash
nest build && typeorm migration:generate -d dist/shared/infrastructure/database/data-source.js src/shared/infrastructure/database/migrations/<nom> --pretty   # db:generate
nest build && typeorm migration:generate --check -d dist/shared/infrastructure/database/data-source.js src/shared/infrastructure/database/migrations/check       # db:check (CI)
nest build && typeorm migration:run -d dist/shared/infrastructure/database/data-source.js                                                                          # db:migrate
```

- Relire surtout les renommages : TypeORM peut générer un `DROP` + `ADD` de colonne, donc une **perte de données**. Écrire alors le `RENAME` à la main.
- **Règle absolue** : tout changement de table/colonne/index/contrainte passe par une migration versionnée et commitée. **Une migration commitée ne se modifie jamais** : on en ajoute une nouvelle. `schema:sync` et `synchronize: true` sont interdits hors bac à sable jetable.
- Au démarrage hors local, l'app vérifie que toutes les migrations sont appliquées (`dataSource.showMigrations()` renvoie `true` s'il en reste) et refuse de démarrer sinon. Elles sont lancées au déploiement, pas par l'app (`migrationsRun: false`).
- Migration destructive (drop, rename, `NOT NULL` sur table remplie) : en deux temps (expand → migrate → contract), jamais dans la même release que le code qui en dépend.
- Historique : `docs/migrations-history.md`.

### I.9. Temps réel (WebSocket)

Canal standard pour prévenir un utilisateur d'un fait qu'il attend (fin de traitement, notification). Pas de polling ; une relecture de secours espacée (20-30 s, bornée) si la socket peut tomber. Ce qui doit être garanti passe par l'outbox, pas par ce canal.

- **Back** : port `UserRealtimePublisher.publish(userId, { type, payload })` appelé depuis un handler ; l'envoi part **après le commit** ; panne du transport loggée, jamais propagée. Charge minimale : identifiants et statut, aucune donnée personnelle.
- **Front** : un seul abonnement ouvert à la connexion ; routage par `type` (`onRealtimeEvent(type, handler)`), charge validée par schéma ; un événement peut devancer la réponse HTTP.
- **Sécurité** : destinataire choisi par le serveur ; room privée `user:<id>` rejointe côté serveur après authentification de la poignée de main (session + origine) ; deny-by-default sur toute autre room.

---

## II. POINTS DE VIGILANCE BACKEND

- **Migrations** : jamais modifier une migration commitée, jamais `synchronize` ni `schema:sync`, toujours relire le SQL généré.
- **Tables** : 7 colonnes au plus ; plusieurs statuts = `_states` (intentions) + `_completed_steps` (étapes terminées), jamais de colonne `status`.
- **Lectures** : une table = TypeORM, 2 ou plus = SQL pur, toujours dans `infrastructure/persistence/readers/` derrière un port.
- **TypeORM** : écrire via `txHost.tx` seulement, avec `insert()` / `update()` ; jamais `save()`, `upsert()` ni `@InjectRepository()`.
- **Serveur `NodeAdapter`** : passé dans `main.ts` et dans chaque test E2E ; rien ne vient d'Express.
- **`TransactionalCommandBus`** : seule porte d'entrée des écritures depuis HTTP, un consumer ou une tâche. Il journalise chaque commande (nom, durée, résultat), **jamais son contenu**, et relance toujours l'erreur ; le détail d'une panne est écrit par le filtre HTTP ou le worker. Audit d'un succès dans la transaction, audit d'un échec après l'annulation.
- **Réponse dans le handler, mapping dans le mapper** : le contrôleur ne construit ni `Command` ni `Response`.
- **Validation active** : un `schema` sans `StandardSchemaValidationPipe` global ne valide rien ; un test E2E envoie un corps invalide et attend 400.
- **Domaine pur** : aucun import `@nestjs/*` / `typeorm` dans `domain/` (`npm run arch` le vérifie).
- **Id généré par le front** pour `create` / `save`, par le backend pour les cas sensibles (I.5) ; `INSERT` strict, jamais de `save()` ORM ni d'upsert sur un id venu du client.
- **Identité et tenant** lus dans le contexte de session côté serveur, jamais dans le body, la query ou un en-tête client.
- **Doc d'API publique/mobile à jour** : toute route consommée par un client externe met à jour son OpenAPI (`summary`, `description`, exemples) dans le même commit ; un test de garde vérifie qu'aucune route n'est sans description.
- **ESM** : `"type": "module"`, `module` et `moduleResolution` à `nodenext` ; imports relatifs avec extension `.js` côté API, `import.meta.dirname` au lieu de `__dirname`.
