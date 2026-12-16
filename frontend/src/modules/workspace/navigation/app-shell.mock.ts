import type {
  AppShellNotification,
  AppShellUser,
  AppShellWorkspace,
} from "@/components/ui/app-shell/types";

// Temporary data: replace with the API when it is available.

export const MOCK_WORKSPACE_USER: AppShellUser = {
  name: "Utilisateur",
  email: "user@example.com",
  initials: "U",
};

export const MOCK_WORKSPACES: AppShellWorkspace[] = [
  { id: "workspace-1", name: "Boutique Baobab", plan: "pro" },
  { id: "workspace-2", name: "Atelier Wax", plan: "free" },
];

export const MOCK_PENDING_ORDERS = "3";

export const MOCK_WORKSPACE_NOTIFICATIONS: AppShellNotification[] = [
  {
    id: "notification-1",
    titleId: "mock.order.title",
    descriptionId: "mock.order.description",
    time: { value: -5, unit: "minute" },
    read: false,
  },
  {
    id: "notification-2",
    titleId: "mock.payment.title",
    descriptionId: "mock.payment.description",
    time: { value: -1, unit: "hour" },
    read: false,
  },
  {
    id: "notification-3",
    titleId: "mock.publication.title",
    descriptionId: "mock.publication.description",
    time: { value: -1, unit: "day" },
    read: true,
  },
];
