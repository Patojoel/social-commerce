---
name: nest-stack
description: "Idiomes NestJS 12 du backend : ESM, NodeAdapter (node:http, sans Express), @nestjs/cqrs, transaction nestjs-cls + TypeORM, validation Zod par Standard Schema, guards, configuration, outbox et worker. Contient le code de référence du socle shared/. À charger avant d'écrire ou modifier du code dans backend/src."
---
# NestJS 12 : idiomes et socle

> Réf : `backend/CLAUDE.md` §I. Une API récente se vérifie sur docs.nestjs.com pour la version installée avant son premier usage.

## TypeScript et ESM

- `"type": "module"`, `module` et `moduleResolution` à `nodenext` ; imports relatifs en **`.js`** ; `import.meta.dirname`.
- `strict`, `noUncheckedIndexedAccess`, `experimentalDecorators`, `emitDecoratorMetadata`.
- Pas d'`enum` : `as const` ou union de littéraux.

## Injection

- Port = token `Symbol` + `@Inject(TOKEN)`.
- Pas de `Scope.REQUEST` : l'acteur, le tenant et la transaction vivent dans `nestjs-cls`.
- `forwardRef` = mauvais découpage : passer par un événement ou un port de lecture.
- Amorçage dans `onApplicationBootstrap` : NestJS 12 appelle les hooks par niveau de hiérarchie.

## Démarrage

```ts
const app = await NestFactory.create<NestNodeApplication>(
  AppModule, new NodeAdapter({ trustProxy: 'loopback' }), { bufferLogs: true },
);
app.useLogger(app.get(Logger));          // nestjs-pino, avec masquage des données sensibles
app.use(helmet());
app.setGlobalPrefix('api/v1');
app.enableCors({ origin: allowedOrigins, credentials: true });
app.enableShutdownHooks();
app.getHttpServer().keepAliveTimeout = 72_000;
await app.listen(port);
```

Rien ne vient d'Express. `worker.ts` démarre le même `AppModule` sans HTTP : relais d'outbox et tâches planifiées. Webhook signé : option `rawBody: true` pour lire le corps brut.

## Modules racine

```ts
CqrsModule.forRoot(),
TypeOrmModule.forRoot({ ...dataSourceOptions, autoLoadEntities: true }),   // synchronize: false
ClsModule.forRoot({
  global: true,
  middleware: { mount: true },
  plugins: [new ClsPluginTransactional({
    imports: [TypeOrmModule],
    adapter: new TransactionalAdapterTypeOrm({ dataSourceToken: getDataSourceToken() }),
  })],
}),
```

`APP_PIPE` : `StandardSchemaValidationPipe`, sans lequel `@Body({ schema })` ne valide **rien**. `APP_GUARD`, dans l'ordre : limite de débit, `AuthGuard` (tout fermé par défaut, `@Public()` pour ouvrir), `PermissionsGuard`. `APP_FILTER` : `DomainExceptionFilter`.

## Agrégat et événements (`shared/domain`)

```ts
export abstract class IntegrationEvent {
  abstract readonly type: string;        // contrat : 'orders.order_confirmed'
  constructor(readonly occurredAt: Date) {}   // l'id est donné par DomainEventDispatcher
}

export abstract class AggregateRoot {
  #events: IntegrationEvent[] = [];
  protected constructor(readonly isNew: boolean) {}
  protected record(event: IntegrationEvent): void { this.#events.push(event); }
  pullEvents(): IntegrationEvent[] { const events = this.#events; this.#events = []; return events; }
}
```

## Transaction (`shared/application`)

Code : `backend/src/shared/application/transactional-command-bus.ts`. La commande la plus externe ouvre la transaction ; une commande imbriquée la rejoint. Le bus journalise le nom, la durée et le résultat, jamais le contenu, et relance toujours l'erreur.

- Pas de file `afterCommit` : le worker regarde l'outbox chaque seconde. À ajouter avec le temps réel.
- Un subscriber appelle **directement** son handler cible, jamais le bus.
- `EventBus` et sagas de `@nestjs/cqrs` : pas pour nos événements, leurs erreurs n'annulent pas la transaction.

## TypeORM en écriture

```ts
async save(order: Order): Promise<void> {
  const tx = this.txHost.tx;
  const rows = OrderOrmMapper.toRows(order);

  if (order.isNew) {
    await tx.getRepository(OrderOrmEntity).insert({ ...rows.order, version: 1 });
  } else {
    const { id, tenantId, version } = rows.order;
    const { affected } = await tx.getRepository(OrderOrmEntity)
      .update({ id, tenantId, version }, { ...rows.order, version: version + 1 });
    if (affected !== 1) throw new ConcurrencyConflictError();
  }
  if (rows.newStates.length > 0) await tx.getRepository(OrderStateOrmEntity).insert(rows.newStates);
  if (rows.newCompletedSteps.length > 0) await tx.getRepository(OrderCompletedStepOrmEntity).insert(rows.newCompletedSteps);
  await this.events.dispatch(order.pullEvents());
}
```

- **Jamais `save()` ni `upsert()` de TypeORM** : sur un id existant, la ligne est mise à jour, même celle d'un autre tenant.
- **Jamais `@InjectRepository()`** pour écrire : hors transaction, sans erreur visible.
- `23505` (unicité) traduit en `ConflictError` dans le repository.
- `type` SQL explicite sur chaque colonne. Ni `eager`, ni `@BeforeInsert`, ni `@EventSubscriber`.

## Outbox et worker

PostgreSQL seul au démarrage (cahier des charges) : ni RabbitMQ, ni Redis.

- `DomainEventDispatcher.dispatch(agregat.pullEvents())`, appelé par le repository, insère l'événement dans `outbox` **dans la transaction**.
- `OutboxRelay` : réserve par `UPDATE … FOR UPDATE SKIP LOCKED` en programmant le prochain essai, livre, puis supprime la ligne. 10 essais au plus.
- Le relais garantit l'**idempotence** : il insère dans `processed_events` et appelle le consumer dans la même transaction.

```ts
@Injectable()
export class OpenWalletConsumer extends IntegrationEventConsumer {
  readonly name = 'wallet.open-wallet';           // unique, ne se renomme pas
  readonly consumes = 'identity.tenant_registered';
  constructor(private readonly commands: TransactionalCommandBus) { super(); }

  async handle(message: IntegrationMessage): Promise<void> {
    await this.commands.execute(OpenWalletMessageMapper.toCommand(message));   // valide payload avec Zod
  }
}
```

## Erreurs

Le domaine lève des erreurs nommées avec un `code` stable ; `DomainExceptionFilter` les traduit en HTTP. Aucun `HttpException` hors de `infrastructure/http`. Une panne système n'est jamais avalée.

## Checklist

- [ ] Imports `.js`, pas de `__dirname`, pas d'`enum` ?
- [ ] Écriture par `TransactionalCommandBus`, repository sur `txHost.tx`, `insert()` ou `update()` ?
- [ ] Route : permission ou `@Public()`, schéma Zod strict, `ParseUUIDPipe` ?
- [ ] Variable d'environnement dans le schéma de config et `.env.example` ?
- [ ] Rien d'Express ?
