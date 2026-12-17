# Événements

Tout nouvel événement est ajouté ici dans le commit qui le crée.

- **DomainEvent** : synchrone, même transaction. Entre deux agrégats, seulement si une règle métier l'exige. Pas encore écrit dans le socle.
- **IntegrationEvent** : après le commit, par l'outbox, livré au moins une fois. Son `type` ne se renomme pas.

| Événement | Nature | `type` (`<contexte>.<fait>`) | Émis par | Réaction | Comment le rejeu est absorbé |
|---|---|---|---|---|---|
