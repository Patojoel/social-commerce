import type { LucideIcon } from "lucide-react"

export interface AppShellNavItem {
  title: string
  href: string
  icon: LucideIcon
  badge?: string
  items?: {
    title: string
    href: string
  }[]
}

export interface AppShellNavigationGroup {
  label: string
  items: AppShellNavItem[]
}

export interface AppShellConfig {
  brand: string
  user: {
    name: string
    email: string
    initials: string
  }
  navigation: AppShellNavigationGroup[]
}