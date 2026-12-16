import type {
  AppShellNotification,
  AppShellUser,
} from "@/components/ui/app-shell/types";

// Temporary data: replace with the API when it is available.

export const MOCK_ADMIN_USER: AppShellUser = {
  name: "Administrateur",
  email: "admin@example.com",
  initials: "A",
};

export const MOCK_ADMIN_NOTIFICATIONS: AppShellNotification[] = [
  {
    id: "notification-1",
    titleId: "mock.business.title",
    descriptionId: "mock.business.description",
    time: { value: -20, unit: "minute" },
    read: false,
  },
  {
    id: "notification-2",
    titleId: "mock.paymentReview.title",
    descriptionId: "mock.paymentReview.description",
    time: { value: -1, unit: "day" },
    read: true,
  },
];
