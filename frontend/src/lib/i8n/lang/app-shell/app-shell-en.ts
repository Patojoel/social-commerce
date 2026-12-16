import type { appShellFrLang } from "./app-shell-fr";

export const appShellEnLang: Record<keyof typeof appShellFrLang, string> = {
  "appShell.workspaces": "Workspaces",
  "appShell.createWorkspace": "Create workspace",
  "appShell.createWorkspaceDescription": "Give your new workspace a name.",
  "appShell.workspaceName": "Workspace name",
  "appShell.plan.free": "Free",
  "appShell.plan.pro": "Pro",

  "appShell.account": "Account",
  "appShell.logout": "Log out",
  "appShell.logoutMock": "Simulated log out",
  "appShell.logoutMockDescription": "Authentication is not connected yet.",

  "appShell.notifications": "Notifications",
  "appShell.unread": "unread",
  "appShell.unreadCount": "{count, plural, =0 {No unread notifications} one {# unread notification} other {# unread notifications}}",
  "appShell.readAll": "Mark all as read",
  "appShell.pending": "pending",

  "appShell.breadcrumb": "Breadcrumb",
  "appShell.toggleSidebar": "Toggle sidebar",
  "appShell.sidebar": "Sidebar",
  "appShell.sidebarDescription": "Mobile navigation menu.",
};
