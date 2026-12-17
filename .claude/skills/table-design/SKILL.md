---
name: table-design
description: "Règles de construction des tables PostgreSQL du backend : 7 colonnes maximum, cycle de vie séparé en table des intentions (_states) et table des étapes terminées (_completed_steps), statut déduit et jamais stocké, isolation par tenant. À charger avant de créer ou modifier une table, une *.orm-entity.ts ou une migration, et avant de concevoir un agrégat qui a plusieurs statuts."
---

# Construire une table

> Réf : `backend/CLAUDE.md` §I.8. Persistance TypeORM : skill `nest-stack`. Lecture : skill `sql-query`.

## Règle 1 : 7 colonnes maximum

Tout compte : `id`, `tenant_id`, `version`, dates, clés étrangères. Au-delà, la table mélange deux sujets : **la découper**.

| Au lieu d'une table `products` de 12 colonnes | Colonnes |
|---|---|
| `products` | id, tenant_id, sku, name, version |
| `product_descriptions` | product_id, tenant_id, text |
| `product_prices` | product_id, tenant_id, price_minor, currency |
| `product_stocks` | product_id, tenant_id, mode, quantity |

- Découper par **sujet qui change ensemble**, pas au hasard pour tenir dans 7.
- Table 1-1 : la clé primaire **est** l'id du parent (`product_id`), pas un nouvel id.
- Ces tables appartiennent au même agrégat : un seul repository, une seule transaction, une seule `version` (celle de la racine).
- Pas de contournement : ni colonne `jsonb` fourre-tout, ni valeurs concaténées. `jsonb` est réservé à une donnée vraiment libre (corps d'un webhook).
- `created_at` / `updated_at` seulement si quelqu'un les lit. L'id UUID v7 est déjà trié par date de création.

## Règle 2 : plusieurs statuts = deux tables de plus

Dès qu'un objet passe par **plusieurs statuts**, il n'a **pas** de colonne `status`. On sépare ce qui est **demandé** de ce qui est **fait** :

| Table | Contient | Exemple |
|---|---|---|
| `<x>s` | l'objet, sans statut | `orders` |
| `<x>_states` | **uniquement les intentions** : quelle étape est demandée, par qui, quand | `order_states` |
| `<x>_completed_steps` | **uniquement les étapes terminées**, confirmées ou rejetées, avec leurs informations | `order_completed_steps` |

```sql
CREATE TABLE order_states (                  -- 6 colonnes
  id uuid PRIMARY KEY, tenant_id uuid NOT NULL, order_id uuid NOT NULL,
  step text NOT NULL, requested_by uuid, requested_at timestamptz NOT NULL,
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES orders (tenant_id, id)
);
CREATE TABLE order_completed_steps (         -- 7 colonnes
  state_id uuid PRIMARY KEY, tenant_id uuid NOT NULL, order_id uuid NOT NULL,
  step text NOT NULL, outcome text NOT NULL CHECK (outcome IN ('confirmed', 'rejected')),
  completed_by uuid, completed_at timestamptz NOT NULL,
  FOREIGN KEY (tenant_id, state_id) REFERENCES order_states (tenant_id, id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES orders (tenant_id, id)
);
CREATE INDEX order_states_order_idx ON order_states (tenant_id, order_id, requested_at DESC);
CREATE INDEX order_completed_steps_current_idx
  ON order_completed_steps (tenant_id, order_id, completed_at DESC, state_id DESC)
  WHERE outcome = 'confirmed';
```

- **Les deux tables ne font que grandir** : `INSERT` seulement, jamais `UPDATE` ni `DELETE`. L'historique est gratuit.
- `state_id` est la **clé primaire** des étapes terminées : une intention se termine **une seule fois**. Un webhook rejoué est refusé par la base (23505).
- `step` porte le nom de l'étape visée, au passé : `confirmed`, `paid`, `shipped`, `cancelled`.
- **Informations propres à une étape** (transporteur, référence de paiement, motif) : une table de détail 1-1 (`order_shipments` : state_id, tenant_id, carrier, tracking_number), seulement si l'étape en a.
- **Action immédiate** (un vendeur confirme) : intention et étape terminée dans la **même transaction**.
- **Action qui attend un tiers** (paiement, publication) : intention tout de suite, étape terminée à la réponse du tiers.

### Statut courant

Il se **déduit** : dernière étape `confirmed`. Une intention sans étape terminée est **en attente**.

```sql
SELECT o.id, o.order_number, COALESCE(current.step, 'created') AS status, pending.step AS pending_step
FROM orders o
LEFT JOIN LATERAL (
  SELECT c.step FROM order_completed_steps c
  WHERE c.tenant_id = o.tenant_id AND c.order_id = o.id AND c.outcome = 'confirmed'
  ORDER BY c.completed_at DESC, c.state_id DESC LIMIT 1
) current ON true
LEFT JOIN LATERAL (
  SELECT s.step FROM order_states s
  WHERE s.tenant_id = o.tenant_id AND s.order_id = o.id
    AND NOT EXISTS (SELECT 1 FROM order_completed_steps c WHERE c.state_id = s.id)
  ORDER BY s.requested_at DESC LIMIT 1
) pending ON true
WHERE o.tenant_id = $1
ORDER BY o.id DESC LIMIT 20;
```

Si `query-perf` **mesure** qu'une liste filtrée par statut est trop lente, il propose une table de lecture `<x>_current_status` (x_id, tenant_id, step, since), écrite dans la même transaction. Jamais d'avance, toujours avec l'accord du user.

### Dans l'agrégat

- `request(step)` enregistre l'intention ; `complete(stateId)` et `reject(stateId)` la terminent. Les transitions permises sont vérifiées **là**, pas en SQL ni dans le handler.
- Le repository recharge le statut courant et les intentions en attente, pas tout l'historique.
- Chaque intention et chaque étape terminée **incrémente la `version`** de la racine : deux demandes simultanées ne passent pas toutes les deux.

## Règle 3 : toujours

- `tenant_id` sur **chaque** table métier, en tête des index. Clé étrangère **composée** `(tenant_id, x_id)` : la base refuse un lien entre deux tenants. Elle exige `UNIQUE (tenant_id, id)` sur la table visée.
- Id `uuid` reçu du front ou d'`IdGenerator`, jamais généré par la base.
- Montants en **entier** (`bigint`, suffixe `_minor`) avec leur devise. Jamais `float`.
- Dates en `timestamptz`. Noms en `snake_case`, tables au pluriel.
- Une règle d'unicité métier = une contrainte `UNIQUE`, pas seulement un contrôle dans le code.
- Grand livre (`credit_ledger_entries`) : immuable, une correction est une nouvelle ligne.

## Contrôle automatique

```bash
node .claude/skills/table-design/scripts/check-tables.mjs backend/src
```

Il refuse plus de 7 colonnes, un champ de statut et un id généré par la base. Une exception se demande au user et se note dans `docs/domains.md`.

## Checklist

- [ ] 7 colonnes ou moins, découpage par sujet ?
- [ ] Plusieurs statuts : `_states` + `_completed_steps`, aucune colonne `status` ?
- [ ] Deux tables en `INSERT` seul, `state_id` en clé primaire des étapes terminées ?
- [ ] `tenant_id` partout, clés étrangères composées, index qui commencent par `tenant_id` ?
- [ ] `check-tables.mjs` vert ?
