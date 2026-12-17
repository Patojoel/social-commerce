---
name: refactoring
description: "Refactoring sûr du backend : changer la structure sans changer le comportement, sous tests verts, par petits pas, avec tsc, lint et dependency-cruiser. À charger quand la tâche est de refactorer, nettoyer, simplifier ou migrer un module existant."
---

# Refactoring — comportement préservé, sous tests

> Refactorer = changer la **structure** sans changer le **comportement observable**. La sûreté vient des
> **tests** (et du compilateur). Complète `clean-code` (écrire juste du premier coup) : ici on **corrige après**.

## Règle d'entrée : pas de refactoring sans filet

- Le code visé est-il **couvert** (unit sur fakes, intégration, E2E) ? Oui → refactore sous couverture.
- Sinon → écris d'abord des **tests de caractérisation** qui figent le comportement **actuel** (bugs compris),
  au niveau le plus haut qui reste stable (souvent l'E2E HTTP ou le comportement d'écran). Voir skill `tdd`.

## Protocole

1. **Tests verts + `npm run typecheck` + `npm run arch` verts** avant de commencer (sinon, stabilise d'abord).
2. **Petits pas atomiques** : une transformation à la fois (extraire une fonction, introduire un VO, déplacer une
   règle du handler vers l'agrégat, remplacer un appel inter-module par un événement, extraire un hook) —
   **jamais** structure + comportement dans le même pas.
3. **Tests après chaque pas** ; au moindre rouge, on revient en arrière (`git restore`), on ne « répare pas en avant ».
4. **Un commit par pas** (`refactor(<module>): …`).
5. **Comportement final identique** — y compris le contrat HTTP (`Response`, codes d'erreur), les événements
   publiés (`type` et charge) et le schéma BD. Un changement de schéma n'est pas un refactoring :
   migration + test d'intégration.

Outils qui sécurisent un pas : renommage/déplacement par le serveur de langage (pas à la main), `tsc --noEmit`
après chaque déplacement, `knip` pour trouver le code et les exports morts à supprimer.

## Quand refactorer — et quand s'abstenir

- **Oui** : un smell **bloque** un changement à venir, ou est **avéré** et répété (règle de trois).
- **Non** : refactoring **spéculatif**, ou qui **ajoute** une abstraction sans besoin présent.

## Cibles (catalogue partagé avec `clean-code`)

- **Back** : handler obèse (SRP), contrôleur gras, règle métier dans un guard/mapper/subscriber, `if` sur un
  snapshot dans un handler, import `@nestjs/*`/`typeorm` dans `domain/`, `new Date()`/`randomUUID()` dans le
  domaine, provider `Scope.REQUEST`, `forwardRef`, table de plus de 7 colonnes, champ `status`, `save()` de TypeORM, CTE non filtrée, agrégation JS en O(n²), appel
  direct d'un handler d'un autre module, `CommandBus` brut dans un contrôleur, `vi.fn()` en guise de fake.

## Migrations de version (Nest, TypeORM…)

Une montée de version majeure est un refactoring : branche dédiée, lecture du guide de migration officiel,
codemods officiels d'abord, un pas par rupture, suite complète verte à chaque pas, aucune feature mêlée.

## Périmètre

- Ne mélange pas refactoring et feature dans le même lot/commit — deux intentions, deux passes.
- Reste dans le module demandé ; signale les smells voisins sans les traiter.

## Avant de conclure

- [ ] Comportement inchangé (tests verts, mêmes assertions qu'avant) ?
- [ ] Chaque pas est-il atomique et commité ?
- [ ] `typecheck`, `lint`, `arch` verts ?
- [ ] N'as-tu pas **ajouté** de complexité au nom du « propre » ? As-tu supprimé ce qui était devenu mort ?
