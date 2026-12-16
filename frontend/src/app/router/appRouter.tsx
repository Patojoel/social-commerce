import { createBrowserRouter, Navigate } from "react-router-dom";

import { ModulePlaceholder } from "@/components/ui/ModulePlaceholder";
import { AdminDashboardLayout } from "@/modules/admin/layouts/AdminLayout";
import { workspaceRoutes } from "@/modules/workspace/routes/workspaceRouter";
import { APP_ROUTES } from "./appRoutes";
import type { AppStore } from "../store/create-store";

export const AppRouter = ({ store }: { store: AppStore }) =>
  createBrowserRouter([
    {
      path: APP_ROUTES.base,
      element: <Navigate to={APP_ROUTES.workspace} replace />,
    },
    // Espace Workspace
    ...workspaceRoutes(store),

    // Espace Administration
    {
      path: "/admin",
      element: <AdminDashboardLayout />,
      children: [
        {
          path: "dashboard",
          element: (
            <ModulePlaceholder
              titleId="app.admin"
              descriptionId="pages.admin.dashboard.description"
            />
          ),
        },
        {
          path: "analytics",
          element: (
            <ModulePlaceholder
              titleId="sidebar.analytics"
              descriptionId="pages.admin.analytics.description"
            />
          ),
        },
        {
          path: "users",
          element: (
            <ModulePlaceholder
              titleId="sidebar.users"
              descriptionId="pages.admin.users.description"
            />
          ),
        },
        {
          path: "businesses",
          element: (
            <ModulePlaceholder
              titleId="sidebar.businesses"
              descriptionId="pages.admin.businesses.description"
            />
          ),
        },
        {
          path: "payments",
          element: (
            <ModulePlaceholder
              titleId="sidebar.payments"
              descriptionId="pages.admin.payments.description"
            />
          ),
        },
        {
          path: "credits",
          element: (
            <ModulePlaceholder
              titleId="sidebar.credits"
              descriptionId="pages.admin.credits.description"
            />
          ),
        },
        {
          path: "transactions",
          element: (
            <ModulePlaceholder
              titleId="sidebar.transactions"
              descriptionId="pages.admin.transactions.description"
            />
          ),
        },
        {
          path: "settings",
          element: (
            <ModulePlaceholder
              titleId="sidebar.settings"
              descriptionId="pages.admin.settings.description"
            />
          ),
        },
      ],
    },
  ]);
