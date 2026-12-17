# Backlog

Un cas d'usage = une action livrable. **Un seul à la fois dans « En cours »** (skill `backend-workflow`).

Ordre tiré des phases du PRD (§8) : **à valider**. Une phase n'est découpée en détail que lorsque son tour arrive.

## En cours

**UC-000 : poser le socle technique.** Une étape à la fois ; on passe à la suivante quand sa preuve est obtenue.

| Étape | Contenu | Preuve | Fait |
|---|---|---|---|
| 1 | Projet NestJS sur `node:http`, sans Express | `GET /api/v1` répond 200, tests verts | 17/12/2026 |
| 2 | PostgreSQL dans Docker, configuration validée au démarrage | une variable manquante empêche le démarrage | 17/12/2026 |
| 3 | TypeORM, première migration et route de santé | migration appliquée, `db:check` vert, `/health` dit que la base répond | 17/12/2026 |
| 4 | Validation des entrées et format des erreurs | un corps invalide rend 400 | 17/12/2026 |
| 5 | Commandes et transaction | une erreur annule toute l'écriture | 17/12/2026 |
| 6.1 | Événements enregistrés avec la commande (`outbox`) | une commande en échec n'enregistre aucun événement | 17/12/2026 |
| 6.2 | Worker qui livre les événements | un événement rejoué n'a qu'un effet | 17/12/2026 |
| 7 | Tests sur une vraie base, contrôle d'architecture, CI | tout passe en une commande | 17/12/2026 |
| 8 | Routes fermées par défaut, limite de débit, en-têtes, logs, alerte sur erreur inattendue | une route sans permission est refusée | |

## Phase 0 : fondations

| UC | Cas d'usage | Module | Critique |
|---|---|---|---|
| UC-001 | Créer un compte et vérifier le contact | `identity` | oui |
| UC-002 | Se connecter et se déconnecter | `identity` | oui |
| UC-003 | Récupérer son accès | `identity` | oui |
| UC-004 | Créer son espace | `tenancy` | oui |
| UC-005 | Choisir l'espace courant | `tenancy` | oui |
| UC-006 | Inviter un membre et lui donner un rôle | `tenancy` | oui |
| UC-007 | Renseigner le profil de l'entreprise | `business` | |
| UC-008 | Journaliser les actions sensibles | `audit` | oui |
| UC-009 | Tenir le grand livre des crédits | `credits` | oui |

**Sortie** : un espace ne voit jamais les données d'un autre, test à l'appui.

## Phase 1 : vente de base

| UC | Cas d'usage | Module | Critique |
|---|---|---|---|
| UC-010 | Créer un produit en brouillon | `catalog` | oui |
| UC-011 | Lister les produits | `catalog` | oui |
| UC-012 | Modifier un produit | `catalog` | oui |
| UC-013 | Activer ou archiver un produit | `catalog` | |
| UC-014 | Ajouter une image à un produit | `media` | oui |
| UC-015 | Créer une page de vente | `sales-pages` | |
| UC-016 | Publier une page sur un sous-domaine de la plateforme | `sales-pages` | oui |
| UC-017 | Commander depuis une page publique | `orders`, `customers` | oui |
| UC-018 | Saisir une commande après un échange social | `orders`, `customers` | |
| UC-019 | Lister les commandes avec leur statut | `orders` | oui |
| UC-020 | Faire avancer une commande : confirmer, préparer, expédier, annuler | `orders` | |
| UC-021 | Être prévenu d'une nouvelle commande | `notifications` | |

**Sortie** : un espace crée un produit, publie sa page, reçoit et traite une commande.

## Phases suivantes, à découper

| Phase | Modules | En attente de |
|---|---|---|
| 2. Social par Outstand | `social-accounts`, `publishing` | accord écrit d'Outstand sur la revente et l'isolation |
| 3. IA et crédits | `ai-content`, `credits`, `billing` | choix du prestataire Mobile Money, prix des plans |
| 4. WhatsApp et publicité | `whatsapp`, `campaigns` | accès et modèles approuvés par Meta |
| 5. Connecteurs natifs | `social-accounts`, `publishing` | validations Meta et TikTok |

## Terminés

| UC | Cas d'usage | Terminé le | Reste à faire |
|---|---|---|---|
