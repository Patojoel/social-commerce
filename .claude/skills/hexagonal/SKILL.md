---
name: hexagonal
description: "Architecture hexagonale (ports et adapters) + CQRS du backend NestJS : où placer chaque fichier, sens des dépendances, rôle du contrôleur, du mapper, du handler et de la Response, câblage des ports. À charger pour structurer un cas d'usage, ajouter une route, câbler un adapter ou décider où va un fichier."
---

# Architecture hexagonale

> Réf : `backend/CLAUDE.md` §I.1 à I.4. Domaine : skill `ddd`. Idiomes Nest : skill `nest-stack`.

## Une seule idée

Le métier est au centre et ne connaît personne. Tout ce qui touche l'extérieur (HTTP, base, fournisseur) est un **adapter** branché sur un **port**.

```
HTTP ─► Controller ─► Mapper ─► Command ─► TransactionalCommandBus ─► Handler ─► Agrégat
                                                                        │  └─► port ◄── adapter TypeORM
client ◄──────────────────────── Response ◄─────────────────────────────┘
```

## Où va chaque fichier (`backend/src/modules/<module>/`)

| Je crée… | Dossier | Fichier |
|---|---|---|
| un agrégat, un VO, une erreur, un événement | `domain/` | `order.ts`, `errors/`, `events/` |
| un port d'écriture | `domain/` | `order.repository.ts` (interface + token) |
| une écriture | `application/commands/<use-case>/` | `.command.ts`, `.response.ts`, `.handler.ts` |
| une lecture | `application/queries/<use-case>/` | `.query.ts`, `.read-model.ts`, `.reader.ts` (port), `.handler.ts` |
| une réaction à un événement | `application/subscribers/` | `when-<fait>.ts` |
| un port vers un fournisseur | `application/ports/` | `payment-provider.port.ts` |
| une table et sa conversion | `infrastructure/persistence/` | `.orm-entity.ts`, `.orm-mapper.ts`, `typeorm-<x>.repository.ts` |
| l'implémentation d'une lecture | `infrastructure/persistence/readers/` | `typeorm-….reader.ts` ou `sql-….reader.ts` |
| une route | `infrastructure/http/` | `<x>.controller.ts`, `mappers/<use-case>.mapper.ts` |
| un adapter de fournisseur | `infrastructure/providers/` | `outstand-publishing.adapter.ts` |
| le câblage | `infrastructure/` | `<module>.module.ts` |

## Sens des dépendances

`infrastructure → application → domain`. Jamais l'inverse. Un module n'importe jamais l'`infrastructure/` d'un autre, sauf son `<module>.module.ts` pour le câblage Nest. Vérifié par dependency-cruiser (`npm run arch`, [configuration à copier](templates/dependency-cruiser.cjs)) :

| Règle | Depuis | Interdit |
|---|---|---|
| `domain-is-pure` | `domain/` | `@nestjs/*`, `typeorm`, `zod`, `application/`, `infrastructure/` |
| `application-no-infra` | `application/` | `infrastructure/`, `typeorm`, `pg`, HTTP |
| `no-foreign-infra` | `modules/a` | `modules/b/infrastructure` |
| `no-circular` | tout | cycles |

## Qui fait quoi

1. **Contrôleur** : une instruction, `return this.commands.execute(XMapper.toCommand(id, body, actor));`. Ni `new XCommand`, ni `new XResponse`, ni logique.
2. **Mapper HTTP** : fonction statique pure, requête → `Command` ou `Query`. `tenantId` et `actorId` viennent de l'`Actor`.
3. **Handler** : charge, appelle l'agrégat, sauve, **construit et retourne la `Response`**. Aucune règle métier.
4. **Agrégat** : toutes les règles, et l'enregistrement des événements.
5. **Adapter** : traduit, ne décide rien. Aucun type d'un SDK externe ne sort de `infrastructure/`.

Toute écriture passe par `TransactionalCommandBus`, y compris depuis un webhook, une tâche ou un consumer.

## Câblage

```ts
@Module({
  imports: [TypeOrmModule.forFeature([OrderOrmEntity, OrderStateOrmEntity, OrderCompletedStepOrmEntity])],
  controllers: [OrdersController],
  providers: [
    { provide: ORDER_REPOSITORY, useClass: TypeOrmOrderRepository },
    { provide: LIST_ORDERS_READER, useClass: SqlListOrdersReader },
    ConfirmOrderHandler,
    ListOrdersHandler,
  ],
})
export class OrdersModule {}
```

Le module est le **seul** endroit qui lie un port à son adapter. Les tokens sont des `Symbol`, exportés à côté de l'interface.

## Entre modules

- **Écrire** ailleurs : par un événement (`DomainEvent` si la même transaction est exigée, sinon `IntegrationEvent` par l'outbox).
- **Lire** ailleurs : par une query SQL ou un port de lecture exporté.

## Checklist

- [ ] Chaque fichier dans sa couche, `npm run arch` vert ?
- [ ] Contrôleur d'une instruction, mapper à part, `Response` construite par le handler ?
- [ ] Port lié à son adapter dans le module seulement ?
- [ ] Aucun type de fournisseur hors de `infrastructure/` ?
