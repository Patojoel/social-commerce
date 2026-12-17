---
name: sql-query
description: "Écriture des lectures (QueryHandlers) du backend NestJS + PostgreSQL : une seule table = TypeORM, jointure de 2 tables ou plus = SQL pur paramétré, toujours derrière un port de lecture implémenté dans infrastructure/. Couvre index, pagination, rapport EXPLAIN. À charger avant d'écrire, relire ou optimiser une query."
---

# Lectures : TypeORM ou SQL pur

> Réf : `backend/CLAUDE.md` §I.2.B. Statut courant d'un objet : skill `table-design`.

## Choisir

| La query lit… | Implémentation | Fichier |
|---|---|---|
| **une seule table** | **TypeORM** (`find`, `findOne`, `findAndCount`) | `typeorm-<use-case>.reader.ts` |
| **2 tables ou plus** (jointure, sous-requête sur une autre table, statut courant) | **SQL pur** paramétré (`` readDb.sql`…` ``) | `sql-<use-case>.reader.ts` |

- `relations`, `leftJoinAndSelect` ou deux `find` assemblés en JavaScript **sont des jointures** : SQL pur.
- Pas de mélange dans un même reader. Si une seconde table arrive, on réécrit en SQL et on renomme le fichier.

## Où

```
application/queries/list-orders/
  list-orders.query.ts         # extends Query<OrderListReadModel>
  list-orders.read-model.ts    # classe readonly
  list-orders.reader.ts        # port : interface + token Symbol
  list-orders.handler.ts       # @QueryHandler : appelle le port, retourne le read model
infrastructure/persistence/readers/
  sql-list-orders.reader.ts    # ou typeorm-….reader.ts
```

Le handler ne connaît ni TypeORM ni le SQL : passer de l'un à l'autre ne change que l'adapter.

```ts
// Une table : TypeORM
@Injectable()
export class TypeOrmListCategoriesReader implements ListCategoriesReader {
  constructor(@Inject(READ_DB) private readonly readDb: DataSource) {}

  async list(tenantId: string): Promise<CategoryReadModel[]> {
    const rows = await this.readDb.getRepository(CategoryOrmEntity).find({
      select: { id: true, name: true },
      where: { tenantId },
      order: { name: 'ASC' },
      take: 100,
    });
    return rows.map((row) => new CategoryReadModel(row.id, row.name));
  }
}

// Deux tables ou plus : SQL pur
@Injectable()
export class SqlGetOrderReader implements GetOrderReader {
  constructor(@Inject(READ_DB) private readonly readDb: DataSource) {}

  async get(tenantId: string, orderId: string): Promise<OrderReadModel | undefined> {
    const [row] = await this.readDb.sql<OrderRow[]>`
      SELECT o.id, o.order_number, c.name AS customer_name, o.total_minor
      FROM orders o
      JOIN customers c ON c.tenant_id = o.tenant_id AND c.id = o.customer_id
      WHERE o.tenant_id = ${tenantId} AND o.id = ${orderId}`;
    return row && new OrderReadModel(row.id, row.order_number, row.customer_name, Number(row.total_minor));
  }
}
```

## Règles communes

1. **`tenant_id` filtré dès l'entrée**, dans chaque `where`, chaque CTE et **chaque jointure**.
2. **Projection minimale** : `select` explicite, jamais `SELECT *`, jamais une `OrmEntity` en sortie.
3. Lecture pure : aucune écriture. `READ_DB` peut viser un réplica.
4. `numeric` et `bigint` arrivent en **chaînes** : convertir.
5. **Jamais de boucle de requêtes** (N+1) : agréger en SQL (`json_agg`, `LATERAL`, `DISTINCT ON`).
6. Pagination par **curseur** pour une liste qui grandit (`WHERE id < ${after} ORDER BY id DESC LIMIT ${limit + 1}`) ; `page` / `limit` toléré pour une petite liste.

## Règles du SQL pur

- `` sql`… ${valeur}` `` crée un paramètre lié. **Piège** : `${() => texte}` (une fonction) injecte le texte **sans échappement**. Tri dynamique : liste blanche de colonnes, jamais la valeur reçue.
- Liste d'ids : `= ANY(${ids})`.
- Pas de fonction sur une colonne indexée dans le `WHERE` sans index d'expression.
- Index composite : `tenant_id`, puis les égalités, puis le tri. Index partiel pour un filtre constant.

## Test

**E2E uniquement, écrit avant la query** : réponse attendue **et** un autre tenant qui ne voit rien.

## Rapport d'analyse (obligatoire)

1. Choix TypeORM ou SQL, et pourquoi (nombre de tables).
2. Structure : CTE, jointures, filtres.
3. Index **vérifiés sur la vraie base**, jamais supposés :
   ```bash
   docker compose -f backend/compose.yml exec postgres psql -U <user> -d <base> -c \
     "SELECT tablename, indexname, indexdef FROM pg_indexes WHERE tablename IN ('orders');"
   docker compose -f backend/compose.yml exec postgres psql -U <user> -d <base> -c \
     "EXPLAIN (ANALYZE, BUFFERS) <requête avec des valeurs réalistes>;"
   ```
   Sur un volume réaliste (`generate_series`) : un plan sur 10 lignes ne prouve rien. Tableau : colonne | index existant | recommandation.
4. Synthèse 🔴 Critique / 🟡 Important / 🟠 Mineur, avec l'impact.

Une query TypeORM sur une table : points 1 et 3 suffisent. Index manquant : déclaré dans l'`.orm-entity.ts` (`@Index`), migration générée et relue.

## Checklist

- [ ] Une table = TypeORM, plusieurs = SQL pur ? Nom du fichier cohérent ?
- [ ] Port dans `application/`, implémentation dans `infrastructure/` ?
- [ ] `tenant_id` dans chaque filtre et chaque jointure ?
- [ ] Aucun `${() => …}` avec une valeur venue de l'extérieur ?
- [ ] E2E écrit d'abord, cas « autre tenant » compris ?
- [ ] Rapport avec index et `EXPLAIN` réellement exécutés ?
