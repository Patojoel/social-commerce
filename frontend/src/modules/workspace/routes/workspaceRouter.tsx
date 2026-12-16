import { Navigate, type RouteObject } from "react-router-dom";

import { WorkspaceLayout } from "../layouts/WorkspaceLayout";
import { ModulePlaceholder } from "@/components/ui/ModulePlaceholder";
import type { AppStore } from "@/app/store/create-store";
import { createBusinessRoutes } from "../business/config/routes/businessRouter";
import { WORKSPACE_ROUTES } from "./routes";

export const workspaceRoutes = (store: AppStore): RouteObject[] => [
  {
    path: WORKSPACE_ROUTES.base,
    element: <WorkspaceLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/app/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: (
          <ModulePlaceholder
            title="Dashboard"
            description="Vue générale de votre activité commerciale."
          />
        ),
      },

      ...createBusinessRoutes(store),

      {
        path: "sales-pages",
        element: (
          <ModulePlaceholder
            title="Pages de vente"
            description="Créez et gérez vos pages de vente."
          />
        ),
      },
      {
        path: "orders",
        element: (
          <ModulePlaceholder
            title="Commandes"
            description="Suivez et gérez les commandes de vos clients."
          />
        ),
      },
      {
        path: "customers",
        element: (
          <ModulePlaceholder
            title="Clients"
            description="Consultez et gérez votre clientèle."
          />
        ),
      },

      // Marketing
      {
        path: "marketing/campaigns",
        element: (
          <ModulePlaceholder
            title="Campagnes"
            description="Préparez et pilotez vos campagnes marketing."
          />
        ),
      },
      {
        path: "marketing/publications",
        element: (
          <ModulePlaceholder
            title="Publications"
            description="Gérez vos publications sur les réseaux sociaux."
          />
        ),
      },
      {
        path: "marketing/calendar",
        element: (
          <ModulePlaceholder
            title="Calendrier éditorial"
            description="Organisez vos publications dans le temps."
          />
        ),
      },
      {
        path: "marketing/analytics",
        element: (
          <ModulePlaceholder
            title="Analytiques"
            description="Analysez les performances de vos activités marketing."
          />
        ),
      },

      // Finance
      {
        path: "finance/wallet",
        element: (
          <ModulePlaceholder
            title="Portefeuille"
            description="Consultez votre solde et gérez vos crédits."
          />
        ),
      },
      {
        path: "finance/transactions",
        element: (
          <ModulePlaceholder
            title="Transactions"
            description="Consultez l'historique de vos opérations."
          />
        ),
      },
      {
        path: "finance/subscription",
        element: (
          <ModulePlaceholder
            title="Abonnement"
            description="Consultez et gérez votre formule d'abonnement."
          />
        ),
      },

      // Configuration et support
      {
        path: "settings/integrations",
        element: (
          <ModulePlaceholder
            title="Intégrations"
            description="Connectez vos comptes et services externes."
          />
        ),
      },
      {
        path: "settings",
        element: (
          <ModulePlaceholder
            title="Paramètres"
            description="Configurez votre espace de travail."
          />
        ),
      },
      {
        path: "support",
        element: (
          <ModulePlaceholder
            title="Support"
            description="Consultez l'aide et gérez vos demandes de support."
          />
        ),
      },

      // Route inconnue dans le Workspace
      {
        path: "*",
        element: (
          <ModulePlaceholder
            title="Page introuvable"
            description="Cette page n'existe pas dans votre espace de travail."
          />
        ),
      },
    ],
  },
];
