# Modules backend

Source : cahier des charges, §4. Les colonnes « Commandes » et « Queries » se remplissent quand le code existe. Le premier module terminé devient le **modèle** (★) des suivants.

| Module | Responsabilité | Agrégats principaux | A un cycle de vie | Commandes | Queries |
|---|---|---|---|---|---|
| `identity` | Authentification et identité | User, Credential, Session, Invitation | invitation | | |
| `tenancy` | Isolation et accès multi-tenant | Tenant, Membership, Role, Permission | tenant, membre | | |
| `business` | Configuration commerciale | BusinessProfile, BusinessSettings | | | |
| `catalog` | Catalogue produits | Product, Category, Variant, Stock | produit | | |
| `sales-pages` | Pages de vente et domaines | SalesPage, DomainBinding, Promotion | page, domaine | | |
| `orders` | Commandes et suivi | Order, OrderItem | commande | | |
| `customers` | Référentiel clients | Customer, Consent, CustomerTag | | | |
| `media` | Upload et stockage | MediaAsset, MediaVariant | | | |
| `ai-content` | Générations IA et modération | GenerationJob, PromptTemplate, UsageRecord | génération | | |
| `social-accounts` | Connexion et santé des comptes | SocialConnection, ProviderAccountRef | connexion | | |
| `publishing` | Création, programmation, publication | SocialPost, PostDestination, Schedule | destination | | |
| `campaigns` | Assistant marketing, puis campagnes | MarketingPlan, Campaign, AdAccountRef | campagne | | |
| `whatsapp` | Messagerie officielle | WhatsAppNumber, MessageTemplate, Conversation, Message | modèle, message | | |
| `credits` | Comptabilité des crédits | Wallet, CreditLedgerEntry, CreditReservation | réservation | | |
| `billing` | Abonnements et recharges | Plan, Subscription, Payment, Invoice | abonnement, paiement | | |
| `notifications` | Alertes multi-canaux | Notification, DeliveryAttempt | envoi | | |
| `audit` | Traçabilité et événements externes | AuditEvent, WebhookInbox | webhook reçu | | |

« A un cycle de vie » = table des intentions (`_states`) et table des étapes terminées (`_completed_steps`), sans colonne `status` (skill `table-design`). `OrderStatusHistory` du cahier des charges est donc remplacé par ces deux tables.

## Exceptions acceptées aux règles de tables

| Table | Exception | Raison | Accord du user le |
|---|---|---|---|
