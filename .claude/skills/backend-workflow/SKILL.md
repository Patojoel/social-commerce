---
name: backend-workflow
description: "Processus de travail backend, agile et pas à pas : un seul cas d'usage à la fois, du cadrage à la clôture, avec les agents usecase-writer, backend-architecture, backend-builder, query-perf, backend-reviewer et backend-security. À charger dès que le user demande une fonctionnalité, un module ou un cas d'usage backend, ou pour reprendre le travail en cours."
argument-hint: "[cas d'usage ou module]"
---

# Processus backend : un cas d'usage à la fois

Demande : $ARGUMENTS

**Règle d'or : un seul cas d'usage en cours.** On ne commence pas le suivant tant que celui-ci n'est pas terminé. Un module se construit en plusieurs petits cas d'usage livrables, jamais d'un bloc.

## Les 7 étapes

| # | Étape | Qui | Sortie | On passe à la suite si… |
|---|---|---|---|---|
| 1 | **Cadrer** | `usecase-writer` | `docs/use-cases/UC-xxx.md`, partie 1 : métier ([modèle](templates/use-case.md)) | **le user répond aux questions et valide** |
| 2 | **Concevoir** | `backend-architecture` | même fiche, partie 2 : technique | **le user valide** |
| 3 | **Écrire** | `backend-builder` | code, tests, migration | tests verts |
| 4 | **Lire** | `query-perf` | query et rapport d'index | E2E vert, index vérifiés |
| 5 | **Relire** | `backend-reviewer` | constats classés | 0 bloquant |
| 6 | **Sécuriser** | `backend-security` | constats classés | 0 critique |
| 7 | **Clôturer** | session principale | docs à jour, démo | terminé (voir ci-dessous) |

- L'étape 3 ne concerne que les écritures, l'étape 4 que les lectures : sauter celle qui ne s'applique pas, et le dire.
- Étape 5 : toujours en mode **full**, sautée en mode **light**.
- Étape 6 : dans les deux modes, dès que le périmètre critique du `CLAUDE.md` racine est touché.
- Les agents passent **l'un après l'autre** : chacun part du résultat du précédent.
- Un constat bloquant retourne à `backend-builder`, puis **seule la partie corrigée** est relue. Après 2 allers-retours sans solution, demander au user.

## 1. Cadrer

Lire `docs/backlog.md`. Un cas d'usage est en cours ? Le finir d'abord, ou demander au user. Sinon, le passer dans « En cours » et confier sa fiche à `usecase-writer`. Module pas encore découpé : lui demander d'abord le découpage.

Un cas purement technique (UC-000, le socle) n'a pas de partie métier : passer à l'étape 2 avec `docs/checklists.md`.

**Prêt** quand :
- [ ] il tient en une phrase : « En tant que … je veux … pour … » ;
- [ ] il contient une seule action ; s'il faut un « et », le couper en deux ;
- [ ] ses refus sont connus (qui n'a pas le droit, quel état l'interdit), chaque règle a un exemple et un scénario ;
- [ ] aucune question ouverte qui change les règles ;
- [ ] ce dont il dépend est terminé.

S'il manque une règle métier, **demander au user**. Ne pas l'inventer.

## 2 à 6. Déléguer

Chaque consigne contient : le mode (full ou light), l'identifiant UC et son fichier, le périmètre exact, ce que le rapport doit contenir. Les agents ne voient pas la conversation.

**Validation de la conception** : présenter au user, en bref, les tables, les étapes du cycle de vie, les routes et les questions ouvertes. Attendre son accord **avant tout code** : corriger une table ici coûte une minute, après la migration une journée.

**Un rapport n'est pas une preuve** : relire le diff et relancer les tests avant d'annoncer un résultat.

## 7. Clôturer

**Terminé** quand :
- [ ] règles testées, **nombre** de tests exécutés lu ;
- [ ] `lint`, `typecheck`, `arch` et `check-tables.mjs` verts ;
- [ ] migration relue ; données de démo ajoutées ;
- [ ] 0 bloquant, 0 critique ; le reste noté dans le backlog ;
- [ ] `docs/domains.md`, `docs/events.md`, `docs/glossaire.md`, `docs/migrations-history.md` à jour si concernés ;
- [ ] backlog à jour.

Puis montrer au user ce qui marche (requête et réponse réelles), proposer un commit et le cas d'usage suivant. Ne pas l'enchaîner sans son accord.

## Les principes, étape par étape

| Sigle | Ce qu'il impose ici | Étape | Skill |
|---|---|---|---|
| **DDD** | les mots et les règles du métier dans l'agrégat | 2, 3 | `ddd` |
| **CQRS** | écrire et lire par deux chemins séparés | 2, 3, 4 | `hexagonal`, `sql-query` |
| **TDD** | le test rouge avant le code, une règle à la fois | 3, 4 | `tdd` |
| **SOLID** | une classe, une raison de changer ; dépendre des ports | 3, 5 | `clean-code` |
| **KISS** | la solution la plus simple qui passe le test | 3, 5 | `clean-code` |
| **YAGNI** | rien « pour plus tard » | 2, 3, 5 | `clean-code` |
| **DRY** | factoriser à la 3e répétition réelle, pas avant | 3, 5 | `clean-code` |
| **ACID** | une commande = une transaction | 3 | `nest-stack` |
| **RBAC** | une permission par route | 3, 6 | `security` |
