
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
  PlugIcon,
  HeadsetIcon,
} from "lucide-react"

export const workspaceNavigation: AppShellConfig = {
  brand: "Social Commerce",

  navigation: [
    {
      label: "Vue générale",
      items: [
        {
          title: "Dashboard",
          href: "/app/dashboard",
          icon: LayoutDashboardIcon,
        },
      ],
    },
    {
      label: "Business",
      items: [
        {
          title: "Produits",
          href: "/app/products",
          icon: PackageIcon,
        },
        {
          title: "Pages de vente",
          href: "/app/sales-pages",
          icon: GlobeIcon,
        },
        {
          title: "Commandes",
          href: "/app/orders",
          icon: ShoppingCartIcon,
        },
        {
          title: "Clients",
          href: "/app/customers",
          icon: UsersIcon,
        },
      ],
    },
    {
      label: "Marketing",
      items: [
        {
          title: "Campagnes",
          href: "/app/marketing/campaigns",
          icon: MegaphoneIcon,
        },
        {
          title: "Publications",
          href: "/app/marketing/publications",
          icon: GlobeIcon,
        },
        {
          title: "Calendrier",
          href: "/app/marketing/calendar",
          icon: CalendarDaysIcon,
        },
        {
          title: "Analytiques",
          href: "/app/marketing/analytics",
          icon: ChartNoAxesCombinedIcon,
        },
      ],
    },
    {
      label: "Finance",
      items: [
        {
          title: "Portefeuille",
          href: "/app/finance/wallet",
          icon: WalletIcon,
        },
        {
          title: "Transactions",
          href: "/app/finance/transactions",
          icon: ReceiptIcon,
        },
        {
          title: "Abonnement",
          href: "/app/finance/subscription",
          icon: CreditCardIcon,
        },
      ],
    },
    {
      label: "Configuration",
      items: [
        {
          title: "Intégrations",
          href: "/app/settings/integrations",
          icon: PlugIcon,
        },
        {
          title: "Paramètres",
          href: "/app/settings",
          icon: SettingsIcon,
        },
        {
          title: "Support",
          href: "/app/support",
          icon: HeadsetIcon,
        },
      ],
    },
  ],

  user: {
    name: "Utilisateur",
    email: "user@example.com",
    initials: "U",
  },
}
