---
name: tdd
description: "Tests du backend pilotés par le métier : une règle = un test, rouge d'abord, trois niveaux (unit sur fakes, intégration sur PostgreSQL réel par Testcontainers, E2E HTTP par app.inject). À charger avant d'écrire tout code applicatif et avant d'écrire ou modifier un test."
---

# TDD — Développement piloté par les tests (NestJS)

> Réf : `backend/CLAUDE.md` §I.7. Règle du projet : **un changement non testé n'est pas terminé.**

## On teste un comportement métier, jamais un fichier

Un test décrit **une règle ou un scénario du métier**, tel qu'un utilisateur ou un responsable métier
l'énoncerait, et le vérifie par ce qui est **observable de l'extérieur** du cas d'usage. Le code (handler,
contrôleur, gateway) n'est que le moyen de l'exercer : on doit pouvoir le refactorer sans toucher au test.

- **Partir de la règle, pas de la classe.** Énoncer la règle en une phrase métier : « un abonnement suspendu ne
  peut pas être activé », « un membre ne voit pas les factures d'une autre organisation ». Une règle = un test
  (ou quelques cas limites de cette règle).
- **Nommer par le comportement.** Fichier = la capacité métier ou le parcours (`subscription-lifecycle.test.ts`,
  `invoice-visibility.e2e.test.ts`), jamais le nom d'un fichier de production (`activate-subscription.handler.test.ts`,
  `invoices.controller.spec.ts`). `it()` = la règle en phrase (`it('refuses to activate a suspended subscription')`).
  Le niveau (unit, integration, e2e) se lit dans le dossier et le suffixe. Noms de test **en anglais**.
- **Given / When / Then en vocabulaire métier.** Mise en place par des actions métier via les builders, **une**
  action, puis l'effet métier attendu.
- **Asserter le résultat métier**, pas le chemin : état relu par une lecture du domaine, réponse HTTP, refus et
  son `code`, événement d'intégration consommé par un autre module. Jamais : nombre d'appels à un repository,
  méthode interne appelée, structure d'un objet intermédiaire, classe CSS.
- **Une sortie vers l'extérieur est un comportement.** Événement d'intégration, e-mail, message temps réel se
  vérifient sur un **fake qui les enregistre** (`RecordingMailer`, `InMemoryOutbox`) : « le client reçoit sa
  facture ». Leur **nombre** ne s'asserte que s'il est la règle (« l'activation ne facture qu'une fois »).
- **Un test qui casse au refactoring sans changement de comportement est un mauvais test** : le réécrire sur la règle.

```ts
// ❌ calqué sur le fichier, vérifie la mécanique
describe('ActivateSubscriptionHandler', () => {
  it('calls repository.save once', …);
});
// ✅ la règle métier, vérifiée par son effet observable
describe('Subscription lifecycle', () => {
  it('lets billing know a subscription became active', …);   // événement consommé par la facturation
  it('refuses to activate a suspended subscription', …);      // refus métier et code
});
```

## Cycle

1. **Lister les règles d'abord**, en phrases métier, refus compris (les refus avant les cas passants). C'est la
   liste de travail ; une règle découverte en route s'y ajoute.
2. **Une règle à la fois : Red → Green → Refactor.** Écrire **un** test, **annoncer avant de le lancer la raison
   d'échec attendue** (« attendu : refus SUBSCRIPTION_SUSPENDED, obtenu : OK »), le **voir échouer sur une
   assertion métier pour cette raison-là** (pas sur une erreur de compilation ni d'environnement), écrire le
   minimum pour passer au vert, puis refactorer sous couverture. Jamais plusieurs tests rouges d'avance ; jamais
   de refactoring pendant qu'un test est rouge.
3. Règle suivante, jusqu'à épuiser la liste.

**Ordre des niveaux**, chacun suivant ce cycle :
1. **Unit** : les règles métier du cas d'usage, sur fakes in-memory.
2. **Intégration** : le branchement de chaque adapter réel touché avec sa dépendance (base, broker, stockage).
3. **E2E** : le parcours métier complet par HTTP.
4. **Mutation** (Stryker), seulement sur les règles sensibles (montants, droits, périmètre).

**Exception : un QueryHandler se teste en E2E seulement**, écrit avant la requête (une lecture n'a pas de logique
testable sans la base).

Le rapport donne la liste des règles et, pour chacune, son test et le message d'échec vu.

## Écrire le test

- **Valeur attendue calculée à la main**, en dur (`expect(remaining).toBe(45_000)` pour 75 000 moins 30 000),
  jamais recopiée de la sortie du code ni recalculée par la même formule.
- **Lisible avant d'être factorisé** : chaque test se lit seul. Les builders portent les valeurs par défaut ; ce
  qui compte pour la règle s'écrit dans le test. Ni `if`, ni boucle, ni calcul : un cas par test, ou `it.each`
  dont chaque ligne est un cas.
- **Déterministe et indépendant de l'ordre** :
  - heure via le port `Clock` (`FixedClock`) ; jamais `new Date()` dans
    le code testé ni d'assertion qui dépend du jour ;
  - identifiants fixés par le test ou le builder (`SequentialIdGenerator`), pas d'aléatoire ;
  - aucun état partagé : base isolée par worker, store neuf par test.
- **La doublure se branche depuis le test** : le test construit le fake, lui donne son état, le passe au handler. Un fake câblé ailleurs donne une assertion qui ne peut pas rougir.
- **Un test de droit ou de périmètre s'exécute avec l'autorisation réellement active** : vraie session, vrais
  guards, aucun en-tête de test qui les court-circuite. Les refus se testent en **table de cas**
  (`it.each` : rôle × tenant × action → statut attendu), refus avant accès accordés.
- **Un E2E qui échoue sans qu'aucun test plus bas n'ait rougi** révèle un trou : écrire d'abord le test unit ou
  d'intégration qui l'aurait attrapé, le voir rouge, puis corriger. Un test de haut niveau qui ne vérifie rien
  de plus qu'un test plus bas se supprime.

## Les 3 niveaux (back)

**Pyramide** : beaucoup d'unit, moins d'intégration, **un E2E par parcours métier** (pas un par endpoint).

### 1. Unit — `modules/<m>/tests/unit/*.test.ts`
- Instancie **directement** le handler : `new ActivateSubscriptionHandler(new InMemorySubscriptionRepository(), new FixedClock(...))`.
  Pas de `Test.createTestingModule`, pas de conteneur Nest.
- **Aucun mock framework** (`vi.fn()` pour simuler un port, `vi.mock`, `jest-mock-extended`) : un **fake**,
  implémentation in-memory écrite à la main de l'interface du port, dans `tests/fakes/`.
- **Le fake reproduit ce que l'intégration prouve** : quand l'adapter réel porte une règle (filtre tenant,
  suppression logique, unicité, version), elle est prouvée en intégration et le fake la reproduit ; une
  divergence se corrige dans le fake.
- Données via **builders** (`tests/builders/a-subscription.ts` → `aSubscription().suspended().build()`).
- Erreur métier → `await expect(handler.execute(cmd)).rejects.toThrow(SubscriptionSuspended)` (ou sur le `code`).

### 2. Intégration — `tests/integration/*.int.test.ts`
- **Rôle : prouver le branchement avec l'extérieur sur la vraie dépendance** : repository TypeORM et SQL contre
  PostgreSQL, outbox et consommation par le worker, stockage, e-mail.
- **Testcontainers** (`@testcontainers/postgresql`, etc.), image de la version déployée, démarré **une fois par
  run** (`test/database/start-postgres.ts`) ; une base par fichier de test, clonée d'une base modèle migrée
  (`test/database/create-database.ts`) : rapide et isolé.
- Schéma posé par les **vraies migrations**, jamais par `synchronize`.
- À prouver ici : `insert()` refuse un id déjà pris, une `version` périmée est refusée, une intention ne se termine qu'une fois.
- Identifiants cohérents : ce qu'on insère est ce qu'on relit (sinon l'assertion passe à vide).

### 3. E2E — `tests/e2e/*.e2e.test.ts`
- App Nest complète (`AppModule`) + Testcontainers, créée avec `createNestApplication<NestNodeApplication>(new NodeAdapter())` ; requêtes par `app.inject()`. `overrideProvider` seulement pour les frontières
  externes (horloge, e-mail, paiement, temps réel) par des fakes enregistreurs.
- Un test suit **un parcours métier** (l'admin invite un membre, le membre accepte, il voit la facture de son
  organisation et pas celle d'une autre) et enchaîne plusieurs requêtes avec une vraie session (le test renvoie le cookie et le jeton CSRF reçus).
- **Seul niveau de test des QueryHandlers**, écrit **avant** la query.

## Exécuter les tests

Prérequis intégration/E2E back : Docker démarré (Testcontainers lance ses conteneurs seul).

```bash
npm --prefix backend test -- <chemin|motif>        # unit
npm --prefix backend run test:int -- <chemin>          # intégration
npm --prefix backend run test:e2e -- <chemin>          # E2E
npm --prefix <app> run mutation -- --mutate "<glob des fichiers de règles>"
```

## Règles pratiques

- Ne jamais désactiver (`it.skip`, `it.todo` à la place d'un test rouge) un test pour « faire passer » : corriger la cause.
- Lancer **au minimum** les tests du cas d'usage modifié, et la suite du module si du partagé est touché.
- Ne jamais affirmer qu'un test passe sans l'avoir exécuté.
- **Lire le nombre de tests exécutés**, pas seulement la couleur : « no test files found » ou `0 passed` est un
  faux vert. Le rapport cite le nombre lu dans la sortie.
- `it.only` / `describe.only` interdits au commit (`--allowOnly=false` en CI).
- **Mutation** (Stryker, runner Vitest), sur les règles sensibles seulement, en dernière étape : un mutant qui
  survit est une règle mal vérifiée.

## Checklist avant de valider

- [ ] Liste des règles écrite avant le premier test, refus compris ?
- [ ] Chaque test énonce une règle métier (fichier et `it`), pas un fichier de production ?
- [ ] Assertions sur un effet observable ; un nombre seulement si le nombre est la règle ?
- [ ] Un test à la fois, écrit **avant** le code et vu rouge sur une assertion ; refactoring seulement au vert ?
- [ ] Ordre : unit, intégration, E2E (QueryHandler : E2E seul), mutation si règle sensible ?
- [ ] Valeurs attendues calculées à la main ; ni logique ni boucle dans le test ; horloge et ids fixés ?
- [ ] Unit = fakes in-memory, aucun `vi.fn`/`vi.mock` pour un port, aucune I/O ?
- [ ] Intégration = vraie dépendance via Testcontainers, schéma par les vraies migrations ?
- [ ] Droits et périmètre testés avec les vrais guards, en table de cas ?
- [ ] Nombre de tests exécutés lu dans la sortie ?
- [ ] E2E = un parcours métier, pas un endpoint ?
