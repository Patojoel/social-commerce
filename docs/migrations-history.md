# Historique des migrations

Une ligne par migration, dans le commit qui la crée. Une migration commitée ne se modifie jamais : on corrige par une nouvelle.

| Fichier (`backend/src/shared/infrastructure/database/migrations/`) | Module | Contenu | Destructive |
|---|---|---|---|
| `1797508239019-create-processed-events.ts` | `shared` | table `processed_events` (événements déjà traités) | non |
| `1797512965337-create-outbox.ts` | `shared` | table `outbox` (événements à livrer) | non |
