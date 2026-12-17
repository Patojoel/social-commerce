# Glossaire métier

Un terme métier se traduit **toujours** de la même façon dans le code. Un nouveau terme entre ici avant d'être codé.

| Terme métier | Code | Définition |
|---|---|---|
| Espace, organisation | `Tenant` | Le client de la plateforme ; toutes ses données sont isolées des autres |
| Membre | `Membership` | Le lien entre un utilisateur et un espace, avec un rôle |
| Produit | `Product` | Ce que la boutique vend |
| Page de vente | `SalesPage` | Page publique qui présente un produit et prend des commandes |
| Commande | `Order` | Demande d'achat d'un client |
| Client | `Customer` | L'acheteur ; à ne pas confondre avec `Tenant`, le client de la plateforme |
| Intention | `OrderState` (`<X>State`) | Une étape **demandée**, pas encore faite |
| Étape terminée | `OrderCompletedStep` (`<X>CompletedStep`) | Une étape **faite**, confirmée ou rejetée |
| Portefeuille | `Wallet` | Les crédits d'un espace |
| Grand livre | `CreditLedgerEntry` | Un mouvement de crédits, jamais modifié |
| Réservation | `CreditReservation` | Crédits bloqués en attendant le résultat d'une action |
| Publication | `SocialPost` | Contenu envoyé sur un ou plusieurs réseaux |
| Destination | `PostDestination` | Une publication sur un compte précis, avec son propre résultat |
