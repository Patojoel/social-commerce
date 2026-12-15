import { createBrowserRouter, Navigate } from "react-router-dom";

import { ModulePlaceholder } from "@/components/ui/ModulePlaceholder";
import { AdminDashboardLayout } from "@/modules/admin/layouts/AdminLayout";
import { workspaceRoutes } from "@/modules/workspace/routes/workspace.routes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/app/dashboard" replace />,
  },
  // Espace Workspace
  ...workspaceRoutes,

  // Espace Administration
  {
    path: "/admin",
    element: <AdminDashboardLayout />,
    children: [
      {
        path: "dashboard",
        element: (
          <ModulePlaceholder
            title="Administration"
            description="Vue générale de la plateforme."
          />
        ),
      },
      {
        path: "analytics",
        element: (
          <ModulePlaceholder
            title="Analytiques"
            description="Indicateurs globaux de la plateforme."
          />
        ),
      },
      {
        path: "users",
        element: (
          <ModulePlaceholder
            title="Utilisateurs"
            description="Gestion des utilisateurs de la plateforme."
          />
        ),
      },
      {
        path: "businesses",
        element: (
          <ModulePlaceholder
            title="Entreprises"
            description="Gestion des entreprises inscrites."
          />
        ),
      },
      {
        path: "payments",
        element: (
          <ModulePlaceholder
            title="Paiements"
            description="Suivi des paiements."
          />
        ),
      },
      {
        path: "credits",
        element: (
          <ModulePlaceholder
            title="Crédits"
            description="Configuration et suivi des crédits."
          />
        ),
      },
      {
        path: "transactions",
        element: (
          <ModulePlaceholder
            title="Transactions"
            description="Suivi des transactions de la plateforme."
          />
        ),
      },
      {
        path: "settings",
        element: (
          <ModulePlaceholder
            title="Paramètres"
            description="Configuration de la plateforme."
          />
        ),
      },
    ],
  },
]);
