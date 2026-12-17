---
name: clean-code
description: "Qualité du code au niveau classe et fonction : SOLID comme détecteur de problèmes, KISS, YAGNI, DRY à la troisième répétition, TypeScript strict sans échappatoire, commentaires rares. À charger avant d'écrire, relire ou refactorer du code, en complément de ddd et hexagonal."
---

# Clean code — SOLID, patterns, anti-overengineering (TypeScript)

> Complète ddd/hexagonal (structure) au niveau **classe/fonction**. Fil rouge : **la chose la plus simple qui
> fait passer le test**. On n'ajoute une abstraction que pour un besoin **présent et nommé**.

## SOLID = détecteurs de smells (pas une cérémonie)

L'archi en donne déjà : **DIP** = ports dans `domain/` liés par token ; **SRP** = un handler par cas d'usage ;
**OCP** = subscribers d'événements ; **ISP** = repositories focalisés ; **LSP** = adapters TypeORM et fakes
in-memory interchangeables. Ne les rejoue pas — traque ce qui reste :

- **SRP** — une classe/fonction a **deux raisons de changer** (handler qui valide + calcule + persiste + envoie
  l'e-mail à la main au lieu d'un événement) → sépare.
- **OCP** — un `switch` sur un type destiné à grossir → table de stratégies **si** les cas se multiplient
  réellement ; sinon un `switch` exhaustif sur une union (`satisfies never` dans le `default`) suffit.
- **LSP** — un fake ou un adapter qui jette « non supporté » ou ignore un paramètre → c'est le port qui est mauvais.
- **ISP** — un port/gateway gros dont chaque client n'utilise qu'une part → scinde.
- **DIP** — du code métier qui `new` une dépendance concrète (client HTTP, TypeORM, `new Date()`, `randomUUID()`)
  → injecte un port.

## Patterns — seulement sur une force nommée

Applique un pattern **uniquement** si tu peux nommer la force présente. **Un pattern non justifié EST un smell.**
Ceux qui collent au code : **Factory statique** (`Invoice.issueFor(...)`) · **Value Object** (`Money`, `Period`) ·
**Décorateur** (`TransactionalCommandBus`) · **Observer** (subscribers) · **Builder** (tests) · **Adapter**
(couche de traduction d'un SDK externe). Pas de catalogue GoF exhaustif.

## Garde-fous anti-overengineering (le cœur)

- **YAGNI / KISS** — code le besoin d'aujourd'hui. Aucun paramètre/flag/config « pour plus tard ».
- **DRY par la règle de trois** — pas d'abstraction avant la **3e** occurrence réelle.
- **Test décisif** — avant d'abstraire : peux-tu nommer le **2e usage concret et présent** ? Non → inline.
- **Interfaces** — un **port** (repository, gateway, service externe) garde une interface même à une seule
  implémentation (couture hexagonale ; le fake est la 2e) ; une **classe interne**, NON.
- **Génériques** — un type générique doit avoir au moins deux instanciations réelles ; sinon type concret.
- **Simplicité** — une fonction pure plutôt qu'une classe sans état ; **supprime avant d'ajouter**.
- Pas de « helpers » ou `utils/` fourre-tout : une fonction vit à côté de son seul usage, ou dans le module qui la possède.

## TypeScript strict, sans échappatoire

- Interdits sans justification écrite sur la ligne : `any`, `as` (sauf `as const`), `!` non-null, `@ts-ignore`
  (`@ts-expect-error` + raison si inévitable).
- Valider aux frontières (schéma), puis faire confiance aux types à l'intérieur ; pas de revalidation défensive partout.
- Unions discriminées pour les états (`{ status: 'loading' } | { status: 'ready'; data }`) plutôt que des booléens
  combinés ; `switch` exhaustif.
- `readonly` et `ReadonlyArray` par défaut ; `const` partout ; pas de mutation de paramètre.
- `satisfies` pour vérifier une forme sans perdre l'inférence ; branded types pour les identifiants.
- Retour explicite sur les fonctions exportées ; `unknown` pour une donnée non validée, jamais `any`.
- Asynchrone : pas de promesse flottante (règle lint `no-floating-promises`) ; `Promise.all` pour l'indépendant,
  séquentiel seulement quand l'ordre compte.

## Commentaires — par défaut, ON N'EN ÉCRIT PAS

**Le code** dit ce qu'il fait, **git** dit ce qui a changé, **`docs/*.md`** dit pourquoi l'architecture est ainsi.
Il ne reste au commentaire que **l'invariant non déductible du code, dont l'ignorance casse quelque chose.**

**Le test avant d'écrire** : « qu'est-ce qui casse si le prochain lecteur ne lit pas ça ? » Pas de réponse
concrète → tu ne l'écris pas.

**Interdits — à supprimer à vue, y compris dans l'existant que tu touches :**
- **Le journal des modifications** : « corrigé », « désormais », « avant ça valait X ». Ça va dans le commit.
- **La paraphrase** : le commentaire qui redit la ligne.
- **La pédagogie** : expliquer NestJS ou TypeORM. Un renvoi, pas un cours.
- **La JSDoc/TSDoc qui reformule la signature** (`@param name le nom`). Seulement si elle ajoute unité, borne, effet de bord.
- **La justification de séance** : répondre dans le code à un relecteur.
- **Le code commenté** : supprime — git le garde.
- **La mise en scène** : capitales, ⚠️ en série, paragraphes rhétoriques.

**Bornes, contrôlables :** un commentaire tient en **≤ 3 lignes** ; **aucun bloc > 5 lignes** ; un fichier au-delà
de **~15 %** de lignes de commentaire est suspect.

> **Une prose fausse est pire que pas de prose** : elle dissuade le suivant de vérifier.

## Limites concrètes (garde-fous, pas dogme)

- Fonctions courtes, **≤ 3 paramètres** positionnels (au-delà : objet nommé) ; pas de **paramètre booléen** →
  fonction à l'intention explicite (`activate()` plutôt que `setActive(true)`).
- **Early-return** plutôt qu'imbrication ; pas de nesting > 2-3 niveaux.
- Noms tirés du **langage métier** (glossaire) ; pas d'abréviation obscure ; fichiers en `kebab-case`.
- Export nommé, pas d'`export default` (sauf exigence d'un outil : config, route paresseuse).

## Avant de conclure

- [ ] Chaque abstraction ajoutée répond-elle à un besoin **présent et nommé** ?
- [ ] Le smell détecté a-t-il reçu le fix **minimal** ?
- [ ] Aucun `any`/`as`/`!`/`@ts-ignore` non justifié ?
- [ ] Aurais-tu pu faire **plus simple** à couverture de test égale ?
- [ ] Chaque commentaire survivant porte-t-il un **invariant non déductible**, en ≤ 3 lignes ?
