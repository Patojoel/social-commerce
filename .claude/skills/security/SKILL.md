---
name: security
description: "Invariants de sécurité du backend multi-tenant : isolation entre tenants (IDOR), autorisation, session, CSRF, comptes, données personnelles, webhooks signés, uploads, crédits et paiements, secrets. À charger avant d'écrire ou relire du code qui touche l'un de ces sujets, une route publique ou du SQL."
---

# Sécurité — invariants du backend

> Règle d'or : **ne jamais faire confiance à une entrée client**. Confidentialité par défaut : une donnée n'est
> renvoyée que si l'acteur a le droit de la lire **et** qu'elle appartient à son tenant.

## Isolation multi-tenant (le risque n°1)

- Toute ressource appartient à un **tenant** (`tenantId`). Avant toute lecture/écriture, vérifier que la
  ressource ciblée appartient **au tenant de l'acteur** — pas seulement qu'elle existe.
- **IDOR** : un id reçu dans l'URL ou le body ne prouve rien. Charger **filtré par tenant**
  (`repository.getOfTenant(tenantId, id)`, SQL `WHERE tenant_id = ${tenantId}`). Absent ou d'un autre tenant →
  **404** identique (ne pas révéler l'existence).
- Les QueryHandlers filtrent **toujours** par tenant dès la CTE d'entrée.
- Ids **UUID** (v7), jamais d'entier séquentiel exposé (énumération).
- **Id reçu du front** (`create` / `save`) = donnée non fiable : validé (`z.uuid()`) puis inséré par `insert()` strict.
  Jamais `save()` ni `upsert()` de TypeORM, qui écraseraient la ligne d'un autre tenant. Comptes, sessions, jetons,
  paiements et mouvements de crédits : id généré par le **backend**.
- Clés étrangères composées `(tenant_id, x_id)` : la base refuse un lien entre deux tenants.
- Durcissement recommandé sur les données sensibles : **Row-Level Security** PostgreSQL
  (`SET LOCAL app.tenant_id` posé par la transaction, politique `USING (tenant_id = current_setting('app.tenant_id')::uuid)`),
  rôle applicatif sans `BYPASSRLS`. Défense en profondeur, pas un remplacement du filtre applicatif.

## Autorisation

- **Identité résolue côté serveur** : `AuthGuard` lit la session, pose l'acteur dans le CLS ; `@CurrentActor()`
  le fournit. Jamais un `userId`/`tenantId` lu dans le body, la query ou un en-tête client.
- **Deny-by-default** : `AuthGuard` global ; une route publique porte `@Public()` explicitement.
- **Permissions** : `@RequiresPermission('module:action')` sur chaque route sensible, vérifié par
  `PermissionsGuard` global. Une règle d'accès qui dépend de la ressource (propriétaire, statut) se vérifie
  **dans le handler/l'agrégat** après chargement, pas seulement dans le guard.
- Front : la route protégée et les boutons masqués sont du **confort UX** — le back refuse seul.
- Codes : **401** = session absente/expirée (le front déconnecte), **403** = droit insuffisant (le front masque).

## Session, CSRF, CORS, en-têtes

- Session ou jeton : à décider avec le user au module `identity` (le cahier des charges prévoit `/auth/refresh`).
- Par défaut **session-cookie** (store PostgreSQL) : cookie `HttpOnly`, `Secure`, `SameSite=Lax`
  (ou `Strict`), préfixe `__Host-`, rotation de l'id de session à la connexion et à l'élévation de droits,
  expiration d'inactivité + absolue, invalidation à la déconnexion et au changement de mot de passe.
- **CSRF** actif sur toute méthode non sûre : double-submit signé (`csrf-csrf`) ; le front envoie le jeton en
  en-tête. Les méthodes `GET` n'ont aucun effet de bord.
- JWT seulement pour un client tiers/mobile : durée courte, refresh rotatif à usage unique, révocable, jamais
  dans `localStorage` côté web.
- CORS en **allowlist** d'origines ; jamais `*` avec credentials. `helmet()` (CSP stricte côté front servi).
- **Rate limiting** (`@nestjs/throttler`) renforcé sur connexion, réinitialisation,
  invitation, et toute route publique.

## Comptes : mot de passe, invitation, réinitialisation

- Hash **argon2id** (ou bcrypt coût ≥ 12) ; jamais en clair, jamais loggé ; VO `PasswordHash` à `toString()` muet.
- Jetons d'invitation / réinitialisation : aléatoires (≥ 128 bits, `crypto.randomBytes`), stockés **hachés**,
  expirables, à usage unique, invalidés par un nouveau jeton.
- Réponse **identique** que le compte existe ou non (« si un compte existe, un e-mail a été envoyé »), même durée
  de réponse ; comparaison de secrets en temps constant (`timingSafeEqual`).
- Verrouillage progressif après échecs répétés, sans permettre le verrouillage d'un compte tiers à volonté.

## Données personnelles

- Réponses : projection minimale (jamais hash, jeton, champ interne, donnée d'un autre tenant). Le read model
  liste ce qu'il expose : pas de `SELECT *` sérialisé tel quel.
- Erreurs : message métier et `code` au client ; détail technique dans les logs seulement ; jamais de stack.
- Logs : `nestjs-pino` avec **redaction** (`authorization`, `cookie`, `set-cookie`, `password`, `token`, `email`,
  `phone`…). Pas de donnée personnelle ni de jeton dans une URL ou un log.
- Exports et fichiers : URL signées à courte durée, vérification du tenant à la génération.

## Secrets & configuration

- Aucun secret en repo : variables d'environnement validées au démarrage (schéma Zod) ; `.env` gitignoré ;
  `.env.example` ne porte que des placeholders.
- Front : toute variable `VITE_*` est **publique** → jamais de secret.
- Dépendances : `npm audit` en CI, lockfile commité, versions exactes pour les paquets de sécurité.

## Injection & entrées

- SQL : paramétré uniquement (skill `sql-query`) ; aucune concaténation, tri par allowlist.
- Validation stricte de toute entrée (`z.strictObject`, avec `StandardSchemaValidationPipe` global), y compris query string, params,
  en-têtes utilisés, messages de broker et payloads de webhook.
- **Mass assignment** : la commande liste ses champs ; jamais `Object.assign(entity, body)`.
- **SSRF** : une URL fournie par l'utilisateur n'est jamais appelée sans allowlist de domaines et blocage des IP privées.
- Contenu riche : jamais de `dangerouslySetInnerHTML` sans assainissement (DOMPurify).
- **Upload** : type vérifié par signature (magic bytes) **côté serveur**, taille bornée, nom regénéré, stockage
  hors webroot, analyse antivirus si le projet en a une ; jamais servi avec le type annoncé par le client.
- **Prototype pollution** : pas de merge profond d'objets non validés.

## Webhooks entrants

Signature HMAC vérifiée sur le **corps brut** en temps constant, horodatage borné (anti-rejeu), id d'événement
dédupliqué (table `processed_events`), route `@Public()` dédiée avec rate limit.

## Crédits, paiements et commandes publiques

- **Le prix est relu en base.** Un total, un prix ou un tenant envoyé par le navigateur n'est jamais cru.
- Seul un **webhook signé** crédite un portefeuille, jamais la page de retour du navigateur.
- Grand livre immuable ; `idempotency_key` unique : une référence de paiement crédite **une seule fois**.
- Réservation, puis confirmation ou libération ; une réservation expirée est libérée par une tâche.
- Commande publique : tenant retrouvé par la page ou le domaine, anti-doublon, limite de débit.
- Fournisseurs (Outstand, WhatsApp) : clé côté backend seulement ; leur `tenant_id` n'est pas une frontière de sécurité.

## Messagerie, outbox & concurrence

- Livraison **at-least-once** → consumers idempotents (`processed_events` avec contrainte d'unicité).
- Un message de broker est une entrée non fiable : validé par schéma ; le `tenantId` qu'il porte vient de notre
  outbox, jamais d'un tiers.
- Opérations concurrentes sensibles (paiement, réservation, affectation) : contrainte d'unicité en base et/ou
  verrou optimiste (`version`), pas seulement un contrôle applicatif.

## Temps réel (WebSocket)

Poignée de main authentifiée (session + origine vérifiée), room `user:<id>` rejointe **côté serveur** ;
deny-by-default sur toute autre room ; session revérifiée périodiquement ; un événement ne révèle rien que le
destinataire n'a pas le droit de lire.

## Checklist avant de valider

- [ ] Ressource chargée filtrée par le tenant de l'acteur ; 404 identique hors périmètre ?
- [ ] Identité lue côté serveur ; `@RequiresPermission` présent ; règle liée à la ressource vérifiée après chargement ?
- [ ] CSRF actif ; route publique justifiée, rate-limitée ?
- [ ] Aucune donnée sensible dans la réponse, l'erreur, l'URL ou les logs ?
- [ ] SQL paramétré ; entrées validées en strict ; pas de mass assignment ?
- [ ] Jetons hachés, expirables, à usage unique ; réponses anti-énumération ?
- [ ] Id du front inséré par `insert()` strict ; prix relu en base ; crédit idempotent ?
- [ ] Consumers et webhooks idempotents et authentifiés ?
