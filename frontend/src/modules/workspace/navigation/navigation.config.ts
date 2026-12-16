
import type { AppShellConfig } from "@/components/ui/app-shell/types"

import {
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingCartIcon,
  UsersIcon,
  GlobeIcon,
  MegaphoneIcon,
  CalendarDaysIcon,
  ChartNoAxesCombinedIcon,
  WalletIcon,
  ReceiptIcon,
  CreditCardIcon,
  SettingsIcon,
  HeadsetIcon,
} from "lucide-react"
import {
  MOCK_PENDING_ORDERS,
  MOCK_WORKSPACES,
  MOCK_WORKSPACE_NOTIFICATIONS,
  MOCK_WORKSPACE_USER,
} from "./app-shell.mock"

export const workspaceNavigation: AppShellConfig = {
  brandId: "app.name",
  homeHref: "/app/dashboard",
  accountHref: "/app/settings",

  navigation: [
    {
      labelId: "sidebar.overview",
      items: [
        {
          titleId: "sidebar.dashboard",
          href: "/app/dashboard",
          icon: LayoutDashboardIcon,
        },
      ],
    },
    {
      labelId: "sidebar.business",
      items: [
        {
          titleId: "sidebar.products",
          href: "/app/business/products",
          icon: PackageIcon,
        },
        {
          titleId: "sidebar.salesPages",
          href: "/app/sales-pages",
          icon: GlobeIcon,
        },
        {
          titleId: "sidebar.orders",
          href: "/app/orders",
          icon: ShoppingCartIcon,
          badge: MOCK_PENDING_ORDERS,
        },
        {
          titleId: "sidebar.customers",
          href: "/app/customers",
          icon: UsersIcon,
        },
      ],
    },
    {
      labelId: "sidebar.marketing",
      items: [
        {
          titleId: "sidebar.campaigns",
          href: "/app/marketing/campaigns",
          icon: MegaphoneIcon,
        },
        {
          titleId: "sidebar.publications",
          href: "/app/marketing/publications",
          icon: GlobeIcon,
        },
        {
          titleId: "sidebar.calendar",
          href: "/app/marketing/calendar",
          icon: CalendarDaysIcon,
        },
        {
          titleId: "sidebar.analytics",
          href: "/app/marketing/analytics",
          icon: ChartNoAxesCombinedIcon,
        },
      ],
    },
    {
      labelId: "sidebar.finance",
      items: [
        {
          titleId: "sidebar.wallet",
          href: "/app/finance/wallet",
          icon: WalletIcon,
        },
        {
          titleId: "sidebar.transactions",
          href: "/app/finance/transactions",
          icon: ReceiptIcon,
        },
        {
          titleId: "sidebar.subscription",
          href: "/app/finance/subscription",
          icon: CreditCardIcon,
        },
      ],
    },
    {
      labelId: "sidebar.configuration",
      items: [
        {
          titleId: "sidebar.settings",
          href: "/app/settings",
          icon: SettingsIcon,
          items: [
            { titleId: "sidebar.generalSettings", href: "/app/settings" },
            { titleId: "sidebar.integrations", href: "/app/settings/integrations" },
          ],
        },
        {
          titleId: "sidebar.support",
          href: "/app/support",
          icon: HeadsetIcon,
        },
      ],
    },
  ],

  user: MOCK_WORKSPACE_USER,
  workspaces: MOCK_WORKSPACES,
  notifications: MOCK_WORKSPACE_NOTIFICATIONS,
}
