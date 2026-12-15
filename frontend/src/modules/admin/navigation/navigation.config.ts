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


export const adminNavigation: AppShellConfig = {
  brand: "Administration",

  navigation: [
    {
      label: "Vue générale",
      items: [
        {
          title: "Dashboard",
          href: "/admin/dashboard",
          icon: LayoutDashboardIcon,
        },
        {
          title: "Analytiques",
          href: "/admin/analytics",
          icon: ChartNoAxesCombinedIcon,
        },
      ],
    },
    {
      label: "Gestion",
      items: [
        {
          title: "Utilisateurs",
          href: "/admin/users",
          icon: UsersIcon,
        },
        {
          title: "Entreprises",
          href: "/admin/businesses",
          icon: Building2Icon,
        },
      ],
    },
    {
      label: "Finance",
      items: [
        {
          title: "Paiements",
          href: "/admin/payments",
          icon: CreditCardIcon,
        },
        {
          title: "Crédits",
          href: "/admin/credits",
          icon: WalletIcon,
        },
        {
          title: "Transactions",
          href: "/admin/transactions",
          icon: ReceiptIcon,
        },
      ],
    },
    {
      label: "Configuration",
      items: [
        {
          title: "Paramètres",
          href: "/admin/settings",
          icon: SettingsIcon,
        },
      ],
    },
  ],

  user: {
    name: "Administrateur",
    email: "admin@example.com",
    initials: "A",
  },
}