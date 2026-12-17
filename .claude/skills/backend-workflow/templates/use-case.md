# UC-xxx : <nom>

**Statut** : brouillon | métier validé le AAAA-MM-JJ | conception validée le AAAA-MM-JJ | terminé
**Module** : `<module>`
**En tant que** <rôle>, **je veux** <action>, **pour** <but>.
**Périmètre critique** : non | oui (<lequel>)

---

# Partie 1 : métier (`usecase-writer`)

## Avant et après

- **Avant** : <ce qui doit être vrai pour commencer>
- **Après, si tout va bien** : <résultat garanti>
- **Après, en cas de refus** : <ce qui reste inchangé>

## Règles

| # | Règle (refus d'abord) | Exemple | Source |
|---|---|---|---|
| R1 | | | cahier des charges §… ou `[HYPOTHÈSE]` |

## Déroulement

1. 

## Étapes de l'objet

| Étape | Demandée par | Confirmée par | Possible depuis | Informations à garder |
|---|---|---|---|---|

## Scénarios

**S1 (R1) : <le comportement en une phrase>**
- Étant donné
- Quand
- Alors

## Hors périmètre

- 

## Questions ouvertes

| Question | Recommandation | Réponse du user |
|---|---|---|

---

# Partie 2 : conception (`backend-architecture`)

## Agrégat

<ce qui doit rester cohérent à tout instant ; transitions permises>

## Tables

| Table | Colonnes | Nombre (7 max) | Clés, unicités, index |
|---|---|---|---|

## Contrat

`<MÉTHODE> /api/v1/<route>`, permission `<module>:<action>`

- Requête : <champs> ; id généré par le front | le backend
- `Response` : <champs>
- Erreurs : 400, 403, 404, 409

| Règle | Code d'erreur (422) |
|---|---|
| R1 | |

## Lectures

| Query | Tables lues | Moyen |
|---|---|---|
| | 1 | TypeORM |
| | 2 ou plus | SQL pur |

## Événements

| Fait (au passé) | Même transaction ou outbox | Qui réagit |
|---|---|---|

## Pas d'écriture

1. 

## Questions techniques

| Question | Recommandation | Réponse du user |
|---|---|---|
