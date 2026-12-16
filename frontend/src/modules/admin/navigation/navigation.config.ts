import type { AppShellConfig } from "@/components/ui/app-shell/types"
import {
  LayoutDashboardIcon,
  UsersIcon,
  Building2Icon,
  CreditCardIcon,
  WalletIcon,
  ReceiptIcon,
  SettingsIcon,
  ChartNoAxesCombinedIcon,
} from "lucide-react"
import { MOCK_ADMIN_NOTIFICATIONS, MOCK_ADMIN_USER } from "./app-shell.mock"


export const adminNavigation: AppShellConfig = {
  brandId: "app.admin",
  homeHref: "/admin/dashboard",
  accountHref: "/admin/settings",

  navigation: [
    {
      labelId: "sidebar.overview",
      items: [
        {
          titleId: "sidebar.dashboard",
          href: "/admin/dashboard",
          icon: LayoutDashboardIcon,
        },
        {
          titleId: "sidebar.analytics",
          href: "/admin/analytics",
          icon: ChartNoAxesCombinedIcon,
        },
      ],
    },
    {
      labelId: "sidebar.management",
      items: [
        {
          titleId: "sidebar.users",
          href: "/admin/users",
          icon: UsersIcon,
        },
        {
          titleId: "sidebar.businesses",
          href: "/admin/businesses",
          icon: Building2Icon,
        },
      ],
    },
    {
      labelId: "sidebar.finance",
      items: [
        {
          titleId: "sidebar.payments",
          href: "/admin/payments",
          icon: CreditCardIcon,
        },
        {
          titleId: "sidebar.credits",
          href: "/admin/credits",
          icon: WalletIcon,
        },
        {
          titleId: "sidebar.transactions",
          href: "/admin/transactions",
          icon: ReceiptIcon,
        },
      ],
    },
    {
      labelId: "sidebar.configuration",
      items: [
        {
          titleId: "sidebar.settings",
          href: "/admin/settings",
          icon: SettingsIcon,
        },
      ],
    },
  ],

  user: MOCK_ADMIN_USER,
  notifications: MOCK_ADMIN_NOTIFICATIONS,
}