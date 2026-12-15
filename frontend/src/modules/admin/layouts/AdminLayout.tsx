import { Outlet } from "react-router-dom"

import { AppShellBlock } from "@/components/ui/app-shell"
import { adminNavigation } from "../navigation/navigation.config"

export function AdminDashboardLayout() {
  return (
    <AppShellBlock config={adminNavigation}>
      <Outlet />
    </AppShellBlock>
  )
}