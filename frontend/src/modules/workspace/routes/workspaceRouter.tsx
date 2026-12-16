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
            titleId="sidebar.dashboard"
            descriptionId="pages.workspace.dashboard.description"
          />
        ),
      },

      ...createBusinessRoutes(store),

      {
        path: "sales-pages",
        element: (
          <ModulePlaceholder
            titleId="sidebar.salesPages"
            descriptionId="pages.workspace.salesPages.description"
          />
        ),
      },
      {
        path: "orders",
        element: (
          <ModulePlaceholder
            titleId="sidebar.orders"
            descriptionId="pages.workspace.orders.description"
          />
        ),
      },
      {
        path: "customers",
        element: (
          <ModulePlaceholder
            titleId="sidebar.customers"
            descriptionId="pages.workspace.customers.description"
          />
        ),
      },

      // Marketing
      {
        path: "marketing/campaigns",
        element: (
          <ModulePlaceholder
            titleId="sidebar.campaigns"
            descriptionId="pages.workspace.campaigns.description"
          />
        ),
      },
      {
        path: "marketing/publications",
        element: (
          <ModulePlaceholder
            titleId="sidebar.publications"
            descriptionId="pages.workspace.publications.description"
          />
        ),
      },
      {
        path: "marketing/calendar",
        element: (
          <ModulePlaceholder
            titleId="pages.workspace.calendar.title"
            descriptionId="pages.workspace.calendar.description"
          />
        ),
      },
      {
        path: "marketing/analytics",
        element: (
          <ModulePlaceholder
            titleId="sidebar.analytics"
            descriptionId="pages.workspace.analytics.description"
          />
        ),
      },

      // Finance
      {
        path: "finance/wallet",
        element: (
          <ModulePlaceholder
            titleId="sidebar.wallet"
            descriptionId="pages.workspace.wallet.description"
          />
        ),
      },
      {
        path: "finance/transactions",
        element: (
          <ModulePlaceholder
            titleId="sidebar.transactions"
            descriptionId="pages.workspace.transactions.description"
          />
        ),
      },
      {
        path: "finance/subscription",
        element: (
          <ModulePlaceholder
            titleId="sidebar.subscription"
            descriptionId="pages.workspace.subscription.description"
          />
        ),
      },

      // Configuration et support
      {
        path: "settings/integrations",
        element: (
          <ModulePlaceholder
            titleId="sidebar.integrations"
            descriptionId="pages.workspace.integrations.description"
          />
        ),
      },
      {
        path: "settings",
        element: (
          <ModulePlaceholder
            titleId="sidebar.settings"
            descriptionId="pages.workspace.settings.description"
          />
        ),
      },
      {
        path: "support",
        element: (
          <ModulePlaceholder
            titleId="sidebar.support"
            descriptionId="pages.workspace.support.description"
          />
        ),
      },

      // Route inconnue dans le Workspace
      {
        path: "*",
        element: (
          <ModulePlaceholder
            titleId="pages.workspace.notFound.title"
            descriptionId="pages.workspace.notFound.description"
          />
        ),
      },
    ],
  },
];
