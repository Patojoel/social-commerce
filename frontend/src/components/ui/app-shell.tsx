"use client";

import * as React from "react";
import { ChevronRightIcon } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsiblePrimitive,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast } from "@/components/ui/toast";
import { UserMenu } from "@/components/ui/app-shell/user-menu";
import { WorkspaceSwitcher } from "@/components/ui/app-shell/workspace-switcher";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";
import type { LocalMessage } from "@/lib/i8n/lang/fr";

import type {
  AppShellConfig,
  AppShellNavItem,
  AppShellWorkspace,
} from "@/components/ui/app-shell/types"

function findTitleId(
  config: AppShellConfig,
  pathname: string,
): LocalMessage {
  for (const group of config.navigation) {
    for (const item of group.items) {
      if (item.href === pathname) return item.titleId

      const child = item.items?.find(
        (sub) => sub.href === pathname
      )

      if (child) return child.titleId
    }
  }

  return "sidebar.dashboard"
}

function NavGroup({
  label,
  items,
  activeHref,
  onNavigate,
}: {
  label: string;
  items: AppShellNavItem[];
  activeHref: string;
  onNavigate: (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => void;
}) {
  const { state, isMobile, setOpen, setOpenMobile } = useSidebar();
  const { formatMessage } = useI8nConverter();

  const handleNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    setOpenMobile(false);
    onNavigate(event, href);
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) =>
            item.items ? (
              <Collapsible
                key={item.titleId}
                defaultOpen={item.items.some((sub) => sub.href === activeHref)}
                render={<SidebarMenuItem />}
              >
                <CollapsiblePrimitive.Trigger
                  render={
                    <SidebarMenuButton
                      tooltip={formatMessage({ id: item.titleId })}
                      className="group/collapsible"
                      onClick={() => {
                        // On the icon rail, expand the sidebar so the sub-pages are visible.
                        if (!isMobile && state === "collapsed") setOpen(true);
                      }}
                    />
                  }
                >
                  <item.icon aria-hidden="true" />
                  <span>{formatMessage({ id: item.titleId })}</span>
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="ml-auto text-muted-foreground transition-transform duration-160 group-data-panel-open/collapsible:rotate-90 motion-reduce:transition-none"
                  />
                </CollapsiblePrimitive.Trigger>
                <CollapsiblePanel>
                  <SidebarMenuSub>
                    {item.items.map((sub) => (
                      <SidebarMenuSubItem key={sub.href}>
                        <SidebarMenuSubButton
                          href={sub.href}
                          isActive={sub.href === activeHref}
                          aria-current={
                            sub.href === activeHref ? "page" : undefined
                          }
                          onClick={(event) => handleNavigate(event, sub.href)}
                        >
                          <span>{formatMessage({ id: sub.titleId })}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsiblePanel>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.titleId}>
                <SidebarMenuButton
                  tooltip={formatMessage({ id: item.titleId })}
                  isActive={item.href === activeHref}
                  render={
                    <a
                      href={item.href}
                      aria-current={
                        item.href === activeHref ? "page" : undefined
                      }
                      onClick={(event) => handleNavigate(event, item.href)}
                    />
                  }
                >
                  <item.icon aria-hidden="true" />
                  <span>{formatMessage({ id: item.titleId })}</span>
                </SidebarMenuButton>
                {item.badge ? (
                  <SidebarMenuBadge>
                    {item.badge}
                    <span className="sr-only">
                      {" "}
                      {formatMessage({ id: "appShell.pending" })}
                    </span>
                  </SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            ),
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export interface AppShellBlockProps {
  /** Page content rendered beside the sidebar. */
  children?: React.ReactNode;
  /** Route marked as current on first render. */
  config: AppShellConfig;
  /** How the sidebar collapses on desktop. */
  collapsible?: "offcanvas" | "icon";
  /** Initial desktop state. */
  defaultOpen?: boolean;
  className?: string;
}

function AppShellBlock({
  children,
  config,
  collapsible = "icon",
  defaultOpen = true,
  className,
}: AppShellBlockProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const { formatMessage } = useI8nConverter();

  const activeHref = location.pathname;
  const brand = formatMessage({ id: config.brandId });

  // Kept here because the mobile sidebar unmounts its content when it closes.
  // Local to the session until the API is available.
  const [workspaces, setWorkspaces] = React.useState(config.workspaces ?? []);
  const [activeWorkspaceId, setActiveWorkspaceId] = React.useState(
    workspaces[0]?.id,
  );
  const [notifications, setNotifications] = React.useState(
    config.notifications,
  );

  const activeWorkspace = workspaces.find(
    (workspace) => workspace.id === activeWorkspaceId,
  );

  const handleCreateWorkspace = (name: string) => {
    const workspace: AppShellWorkspace = {
      id: `workspace-${Date.now()}`,
      name,
      plan: "free",
    };

    setWorkspaces((current) => [...current, workspace]);
    setActiveWorkspaceId(workspace.id);
  };

  const handleReadNotification = (notificationId: string) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === notificationId ? { ...item, read: true } : item,
      ),
    );
  };

  const handleReadAllNotifications = () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true })),
    );
  };

  // Mock: replace with the real logout once authentication exists.
  const handleLogout = () => {
    toast.add({
      type: "info",
      title: formatMessage({ id: "appShell.logoutMock" }),
      description: formatMessage({ id: "appShell.logoutMockDescription" }),
    });
  };

  const handleNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();
    navigate(href);
  };

  return (
    <SidebarProvider defaultOpen={defaultOpen} className={className}>
      <Sidebar collapsible={collapsible}>
        <SidebarHeader>
          {activeWorkspace ? (
            <WorkspaceSwitcher
              workspaces={workspaces}
              activeWorkspace={activeWorkspace}
              onSelect={setActiveWorkspaceId}
              onCreate={handleCreateWorkspace}
            />
          ) : (
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link to={config.homeHref} />}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    {brand.charAt(0)}
                  </span>
                  <span className="truncate font-semibold">{brand}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          )}
        </SidebarHeader>

        <SidebarContent>
          {config.navigation.map((group) => (
            <NavGroup
              key={group.labelId}
              label={formatMessage({ id: group.labelId })}
              items={group.items}
              activeHref={activeHref}
              onNavigate={handleNavigate}
            />
          ))}
        </SidebarContent>

        <SidebarFooter>
          <UserMenu
            user={config.user}
            notifications={notifications}
            onReadNotification={handleReadNotification}
            onReadAllNotifications={handleReadAllNotifications}
            onAccount={() => navigate(config.accountHref)}
            onLogout={handleLogout}
          />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur-sm">
          <SidebarTrigger />

          <Separator orientation="vertical" className="h-4" />

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="max-sm:hidden">
                <BreadcrumbLink render={<Link to={config.homeHref} />}>
                  {brand}
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator className="max-sm:hidden" />

              <BreadcrumbItem>
                <BreadcrumbPage>
                  {formatMessage({ id: findTitleId(config, activeHref) })}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ml-auto flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          {children ?? <AppShellPlaceholder />}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function AppShellPlaceholder() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="aspect-video rounded-xl border border-dashed border-border bg-muted/40"
          />
        ))}
      </div>
      <div className="min-h-64 flex-1 rounded-xl border border-dashed border-border bg-muted/40" />
    </>
  );
}

export { AppShellBlock };
