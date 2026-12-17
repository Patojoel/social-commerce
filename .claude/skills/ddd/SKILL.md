---
name: ddd
description: "Conventions DDD du backend : agrégats, value objects, ports, erreurs métier, événements, cycle de vie par intentions et étapes terminées. À charger avant d'écrire ou modifier du code de domaine, ou pour découper un module. Impose un domaine pur, une transaction = un agrégat, des événements au passé enregistrés par l'agrégat, le périmètre tenant."
---

# DDD — Domain-Driven Design (NestJS)

> Réf : `backend/CLAUDE.md` §I, `docs/domains.md`, `docs/events.md`. Module modèle : le premier module complet nommé
> dans `docs/domains.md` (factories, `tenantId`, événements au passé, un handler = un agrégat).

## 1. Langue et langage ubiquitaire

- **Code en anglais** (types, méthodes, champs, événements, dossiers), **commentaires dans la langue de l'équipe**.
- Le vocabulaire vient du cahier des charges (`docs/cahier-des-charges/`) et se traduit **toujours de la même
  façon**. Tenir un tableau `Métier → Code` dans `docs/glossaire.md` ; tout nouveau terme y entre avant d'être codé.
- Signaler les faux amis (un mot métier qui a un autre sens en informatique : « séquence », « session »,
  « période », « compte »…) dans le glossaire.

## 2. Modules, contextes et `shared/`

- Les dossiers `modules/<module>` sont des **modules** d'une même application (une équipe, une base), pas des
  services indépendants. Un module regroupe un ensemble cohérent de concepts.
- **Écrire** dans un autre module passe par un **événement** ; **lire** un autre module est permis (query ou
  port de lecture). Jamais un handler qui appelle le handler ou le repository d'écriture d'un autre module.
- **Lectures CQRS** : les QueryHandlers ne passent pas par les agrégats et peuvent joindre les tables de
  plusieurs modules ; ce n'est pas une fuite.
- **`shared/`** n'accueille qu'un concept utilisé par **au moins trois modules et stable** (`Id`, `Money`,
  `Period`, bus d'événements). Sinon il reste dans son module.
- **Système externe** (paiement, stockage, SMS, IA) : une **couche de traduction** dans `infrastructure/`
  convertit son modèle dans le nôtre ; aucun type de SDK externe n'entre dans `domain/` ni `application/`.
- **Effort proportionné** : le cœur métier se modélise finement ; les zones génériques (fichiers,
  notifications, comptes) restent simples (CRUD assumé si aucune règle).

## 3. Le domaine ne dépend de rien

`domain/` n'importe ni `@nestjs/*`, ni `typeorm`, ni `zod`, ni HTTP, ni `application/`, ni
`infrastructure/`. Pas de décorateur dans `domain/`. Les dépendances externes entrent par des **ports**
(interfaces + token) déclarés dans `domain/`. Un port de repository parle en objets de domaine, jamais en
ligne de table. Les I/O restent dans le handler, pas dans l'agrégat. `npm run arch` (dependency-cruiser) le vérifie.

```ts
// domain/subscription.repository.ts
export interface SubscriptionRepository {
  getOfTenant(tenantId: TenantId, id: SubscriptionId): Promise<Subscription>; // lève NotFoundError
  save(subscription: Subscription): Promise<void>;
}
export const SUBSCRIPTION_REPOSITORY = Symbol('SubscriptionRepository');
```

## 4. Agrégats

- **Conçus par invariants réels** : un agrégat regroupe ce qui doit rester cohérent **à tout instant** (une
  règle métier vraie, pas une commodité d'affichage). Petit : la racine et le minimum d'entités et de VO.
- **Racine seul point d'entrée** ; référence aux autres agrégats **par identifiant**, jamais par objet.
- **Constructeur privé + factories statiques** : `Subscription.start(...)` valide et enregistre l'événement de
  naissance ; `Subscription.restore(snapshot)` reconstitue depuis la base **sans rejouer aucune règle** (des
  données écrites sous des règles antérieures doivent toujours se charger).
- **Mutation par méthode métier** nommée par l'intention (`activate()`, `suspend(reason)`), jamais par setter.
  Champs `private` ; collections exposées en `ReadonlyArray`.
- **Lecture par `snapshot()`** (objet `readonly`) pour le mapper de persistance. **Aucune décision** ne se prend
  sur un snapshot dans un handler : un `if` sur un champ du snapshot est une règle sortie de l'agrégat.
- **C'est l'agrégat qui enregistre ses événements** (`this.record(new SubscriptionActivated(...))`, hérité de
  `AggregateRoot` de `shared/domain`) ; le repository les remet au dispatcher à la sauvegarde. Jamais le handler.
  N'utilise pas l'`AggregateRoot` de `@nestjs/cqrs` dans `domain/` : il couple le domaine au framework.
- **Concurrence** : chaque racine porte une `version` ; une modification fondée sur un état lu par l'utilisateur
  échoue proprement (`ConcurrencyConflictError`) si la version a changé.

```ts
export class Subscription extends AggregateRoot {
  private constructor(private readonly props: SubscriptionProps) { super(); }

  static start(input: StartInput, now: Date): Subscription {
    if (input.seats < 1) throw new SeatCountMustBePositive(input.seats);
    const s = new Subscription({ ...input, version: 0 });
    s.record(new SubscriptionStarted(input.tenantId, input.id, now));
    return s;
  }

  static restore(snapshot: SubscriptionSnapshot) { return new Subscription({ ...snapshot }); }

  activate(at: Date): void {
    if (this.currentStep !== 'started') throw new SubscriptionNotPending(this.props.id);
    this.completeStep('activated', at);          // intention + étape terminée : skill table-design
    this.record(new SubscriptionActivated(this.props.tenantId, this.props.id, at));
  }

  snapshot(): SubscriptionSnapshot { return { ...this.props }; }
}
```

### Cycle de vie

Un agrégat qui a plusieurs statuts n'a **pas** de champ `status` modifiable. Il enregistre des **intentions** et des
**étapes terminées** ; son statut se déduit de la dernière étape confirmée (skill `table-design`). Les transitions
permises sont une règle de l'agrégat : une transition interdite lève une erreur nommée.

## 5. Une transaction = un agrégat

Règle par défaut : une commande modifie **un** agrégat. Un agrégat et ses entités enfants comptent pour un,
même persistés dans plusieurs tables.

Exception assumée : un **`DomainEvent` synchrone** dont le subscriber modifie un autre agrégat **dans la même
transaction**, seulement quand une règle métier exige que les deux soient cohérents au même instant (tout
échoue si l'un échoue). Le nommer comme tel dans `docs/events.md`.

Hors de ce cas, la cohérence entre agrégats, et toujours entre modules, est **éventuelle** : `IntegrationEvent`
via l'outbox, consommateur idempotent, compensation si l'effet échoue. Question : la cohérence incombe-t-elle à
l'utilisateur de cette action (même transaction) ou au système (post-commit) ?

## 6. Value objects

- Un VO n'existe que s'il **porte une règle** (format, borne, calcul). Envelopper chaque `string` « pour faire
  DDD » est de la cérémonie.
- Immuable (`readonly`, `Object.freeze` inutile si constructeur privé), égalité par valeur (`equals`),
  **auto-validé** par une erreur métier nommée (pas `Error` nu), avec son comportement (`money.add`,
  `period.contains(date)`).
- Identifiants typés par **branded types** (`type TenantId = string & { readonly __brand: 'TenantId' }`) :
  zéro coût à l'exécution, plus de confusion entre deux ids.
- **Regrouper ce qui partage un invariant** : une `Period(start, end)` qui interdit `end < start` plutôt que deux dates.
- Un VO qui contient un secret a un `toString()` et un `toJSON()` muets (`'[redacted]'`).

## 7. Invariants, validation, services de domaine

- **Invariant** (toujours vrai pour l'agrégat) → erreur métier levée par l'agrégat ou le VO.
  **Entrée invalide** (attendue, venue de l'utilisateur) → validation à l'entrée (schéma Standard Schema sur
  la route) → 400, pas une erreur de domaine.
- **L'agrégat ne protège que ce qu'il voit.** Une règle qui demande d'autres instances (unicité d'un code,
  d'un e-mail) ou un autre module relève d'un **service de domaine** (sans état, port dans `domain/`) ou du
  handler — et d'une **contrainte d'unicité en base** qui tranche les courses.
- **Le handler orchestre** (charger, appeler l'agrégat ou le service, sauver) et ne porte **aucune règle
  métier**. Pas de logique métier dans un contrôleur, un guard, un pipe, un mapper, une entité TypeORM ou un subscriber.

## 8. Repositories

Un repository **par racine d'agrégat** qui en a besoin : port dans `domain/`, adapter `TypeOrm<X>Repository`
dans `infrastructure/persistence/`, fake `InMemory<X>Repository` dans `tests/fakes/`. Méthodes nommées dans le
langage métier (`getActiveOfTenant(tenantId)`), objets de domaine en entrée et en sortie. `get*` lève
`NotFoundError`, `find*` renvoie `undefined`. Toute méthode prend le `tenantId` (skill `security`).

## 9. Erreurs métier

Hiérarchie dans `shared/domain/errors.ts`, **sans dépendance HTTP** : `DomainError` → `NotFoundError`,
`ConflictError` (dont `ConcurrencyConflictError`), `BusinessRuleViolation`, `ScopeViolationError`.
Une règle du domaine a son erreur **nommée par l'intention** dans `domain/errors/`
(`SubscriptionNotPending extends BusinessRuleViolation`) avec un `code` stable (`SUBSCRIPTION_NOT_PENDING`) que
le front traduit. Le mapping HTTP est fait par `DomainExceptionFilter`. Une panne système (base, réseau) n'est
**jamais catchée** dans un handler ni avalée par un `catch {}`.

## 10. Événements

- **Un fait du métier, au passé, dans le langage ubiquitaire** : `SubscriptionActivated`, `InvoiceIssued`.
  Jamais un nom de persistance ou de CRUD (`*Saved`, `*Created`, `*Updated`).
- Classe immuable portant les **identifiants** utiles (dont `tenantId`), la **date** du fait (`occurredAt` via
  `Clock`, reçue du handler) ; l'id de l'événement est donné par l'outbox ; aucune donnée personnelle superflue, aucune commande embarquée.
- **`DomainEvent`** : synchrone dans la transaction (§5) ; pas encore dans le socle, à ajouter au premier besoin. **`IntegrationEvent`** : post-commit via outbox,
  livré au moins une fois → **consommateur idempotent**. Son `type` (`billing.invoice_issued`) est un contrat
  stocké dans l'outbox : il ne se renomme pas ; une évolution incompatible crée un `type` versionné.
- **Subscribers** dans `application/subscribers/` : une classe qui reçoit le **handler cible injecté** et lui
  délègue ; aucune logique métier ni écriture directe en repository.
- Tout nouvel événement est documenté dans `docs/events.md`.

## 11. Périmètre tenant (multi-organisation)

- Un agrégat **racine de périmètre** porte son `tenantId` directement. Un agrégat rattaché au tenant par un
  parent peut l'hériter, à condition que toute écriture vérifie l'appartenance de ce parent au tenant de la session.
- Une opération ne traverse jamais deux tenants. Cas transverses légitimes, et seulement eux : l'**identité**
  d'une personne liée à plusieurs tenants, l'administration de la plateforme.

## Anti-patterns à refuser

- Règle métier dans un handler (`if` sur un snapshot), un contrôleur, un guard, un mapper, un subscriber.
- Handler qui publie l'événement à la place de l'agrégat ; `EventBus.publish` direct dans un handler.
- Handler d'un module qui appelle le handler ou le repository d'écriture d'un autre module.
- Agrégat qui contient un autre agrégat en champ ; setter public ; tableau interne exposé mutable.
- Import `@nestjs/*`, `typeorm`, `zod` dans `domain/` ; port qui renvoie une ligne de table.
- Événement CRUD ; VO sans règle ; `throw new Error('...')` pour une règle du domaine ; erreur métier qui étend `HttpException`.
- `new Date()` / `randomUUID()` dans le domaine : date par `Clock` ; id reçu du front par la `Command`, ou d'`IdGenerator` pour les cas sensibles.
- Champ `status` modifié en place.

## Checklist avant de valider

- [ ] Terme métier pris dans le glossaire ; code en anglais ?
- [ ] L'agrégat protège un invariant réel ; une règle qui demande d'autres instances est dans un service + contrainte en base ?
- [ ] Une transaction = un agrégat, ou exception §5 justifiée et documentée ?
- [ ] Aucune règle métier dans le handler ; l'agrégat enregistre ses événements ?
- [ ] `domain/` pur (`npm run arch` vert) ?
- [ ] VO porteurs de règle, auto-validés par erreur métier nommée ; ids en branded types ?
- [ ] Événement = fait au passé, avec `tenantId`, `occurredAt`, documenté ; consommateur idempotent ?
- [ ] Subscriber dans `application/subscribers/`, handler injecté, sans logique ?
- [ ] Plusieurs statuts : intentions et étapes terminées, aucun `status` modifiable ?
- [ ] Périmètre tenant vérifié sur toute écriture ?
- [ ] Se combine avec `tdd`, `hexagonal`, `nest-stack`, `clean-code`.
