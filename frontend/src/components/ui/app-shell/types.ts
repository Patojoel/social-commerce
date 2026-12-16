import type { LucideIcon } from "lucide-react"

import type { LocalMessage } from "@/lib/i8n/lang/fr"

export interface AppShellNavItem {
  titleId: LocalMessage
  href: string
  icon: LucideIcon
  badge?: string
  items?: {
    titleId: LocalMessage
    href: string
  }[]
}

export interface AppShellNavigationGroup {
  labelId: LocalMessage
  items: AppShellNavItem[]
}

export interface AppShellUser {
  name: string
  email: string
  initials: string
}

export interface AppShellWorkspace {
  id: string
  name: string
  plan: "free" | "pro"
}

export interface AppShellNotification {
  id: string
  titleId: LocalMessage
  descriptionId: LocalMessage
  /** Relative to now, e.g. { value: -5, unit: "minute" }. */
  time: { value: number; unit: "minute" | "hour" | "day" }
  read: boolean
}

export interface AppShellConfig {
  brandId: LocalMessage
  homeHref: string
  accountHref: string
  user: AppShellUser
  /** When provided, the brand is replaced by the workspace switcher. */
  workspaces?: AppShellWorkspace[]
  notifications: AppShellNotification[]
  navigation: AppShellNavigationGroup[]
}