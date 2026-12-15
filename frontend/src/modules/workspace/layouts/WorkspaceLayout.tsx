import { Outlet } from "react-router-dom"

import { AppShellBlock } from "@/components/ui/app-shell"
import { workspaceNavigation } from "../navigation/navigation.config"

export function WorkspaceLayout() {
  return (
    <AppShellBlock config={workspaceNavigation}>
      <Outlet />
    </AppShellBlock>
  )
}