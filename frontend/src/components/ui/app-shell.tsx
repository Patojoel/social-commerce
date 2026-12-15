"use client";

import * as React from "react";
import {
  // BellIcon,
  // CalendarIcon,
  ChevronRightIcon,
  // ChevronsUpDownIcon,
  // CreditCardIcon,
  // FolderIcon,
  // InboxIcon,
  // LayoutDashboardIcon,
  // LogOutIcon,
  // PlusIcon,
  // SettingsIcon,
  // UserIcon,
  // UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
// import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  // BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsiblePrimitive,
} from "@/components/ui/collapsible";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuGroup,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuShortcut,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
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

import type {
  AppShellConfig,
  AppShellNavItem,
} from "@/components/ui/app-shell/types"
// interface NavItem {
//   title: string;
//   href: string;
//   icon: LucideIcon;
//   badge?: string;
//   items?: AppShellNavItem[]
// }

// Replace these with your app's routes.
// const workspaces = [
//   { name: "Acme Inc", plan: "Pro" },
//   { name: "Acme Labs", plan: "Free" },
// ];


// const user = { name: "Ada Park", email: "ada@acme.com", initials: "AP" };

function findTitle(config: AppShellConfig, pathname: string) {
  for (const group of config.navigation) {
    for (const item of group.items) {
      if (item.href === pathname) return item.title

      const child = item.items?.find(
        (sub) => sub.href === pathname
      )

      if (child) return child.title
    }
  }

  return "Dashboard"
}

// function WorkspaceSwitcher() {
//   const [active, setActive] = React.useState(workspaces[0]);

//   return (
//     <SidebarMenu>
//       <SidebarMenuItem>
//         <DropdownMenu>
//           <DropdownMenuTrigger
//             render={
//               <SidebarMenuButton size="lg" tooltip={active.name}>
//                 <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs/4 font-semibold text-primary-foreground">
//                   {active.name.slice(0, 1)}
//                 </span>
//                 <span className="flex min-w-0 flex-1 flex-col">
//                   <span className="truncate font-medium">{active.name}</span>
//                   <span className="truncate text-xs/4 text-muted-foreground">
//                     {active.plan}
//                   </span>
//                 </span>
//                 <ChevronsUpDownIcon
//                   aria-hidden="true"
//                   className="ml-auto text-muted-foreground"
//                 />
//               </SidebarMenuButton>
//             }
//           />
//           <DropdownMenuContent className="w-56" align="start">
//             <DropdownMenuGroup>
//               <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
//               {workspaces.map((workspace) => (
//                 <DropdownMenuItem
//                   key={workspace.name}
//                   onClick={() => setActive(workspace)}
//                 >
//                   {workspace.name}
//                 </DropdownMenuItem>
//               ))}
//             </DropdownMenuGroup>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem>
//               <PlusIcon aria-hidden="true" />
//               Create workspace
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       </SidebarMenuItem>
//     </SidebarMenu>
//   );
// }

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
  const { state, isMobile, setOpen } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) =>
            item.items ? (
              <Collapsible
                key={item.title}
                defaultOpen={item.items.some((sub) => sub.href === activeHref)}
                render={<SidebarMenuItem />}
              >
                <CollapsiblePrimitive.Trigger
                  render={
                    <SidebarMenuButton
                      tooltip={item.title}
                      className="group/collapsible"
                      onClick={() => {
                        // On the icon rail, expand the sidebar so the sub-pages are visible.
                        if (!isMobile && state === "collapsed") setOpen(true);
                      }}
                    />
                  }
                >
                  <item.icon aria-hidden="true" />
                  <span>{item.title}</span>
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
                          onClick={(event) => onNavigate(event, sub.href)}
                        >
                          <span>{sub.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsiblePanel>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={item.href === activeHref}
                  render={
                    <a
                      href={item.href}
                      aria-current={
                        item.href === activeHref ? "page" : undefined
                      }
                      onClick={(event) => onNavigate(event, item.href)}
                    />
                  }
                >
                  <item.icon aria-hidden="true" />
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {item.badge ? (
                  <SidebarMenuBadge>
                    {item.badge}
                    <span className="sr-only"> unread</span>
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

// function UserMenu() {
//   return (
//     <SidebarMenu>
//       <SidebarMenuItem>
//         <DropdownMenu>
//           <DropdownMenuTrigger
//             render={
//               <SidebarMenuButton size="lg" tooltip={user.name}>
//                 <Avatar size="sm" className="shrink-0">
//                   <AvatarFallback>{user.initials}</AvatarFallback>
//                 </Avatar>
//                 <span className="flex min-w-0 flex-1 flex-col">
//                   <span className="truncate font-medium">{user.name}</span>
//                   <span className="truncate text-xs/4 text-muted-foreground">
//                     {user.email}
//                   </span>
//                 </span>
//                 <ChevronsUpDownIcon
//                   aria-hidden="true"
//                   className="ml-auto text-muted-foreground"
//                 />
//               </SidebarMenuButton>
//             }
//           />
//           <DropdownMenuContent className="w-56" side="top" align="start">
//             <DropdownMenuGroup>
//               <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
//               <DropdownMenuItem>
//                 <UserIcon aria-hidden="true" />
//                 Account
//               </DropdownMenuItem>
//               <DropdownMenuItem>
//                 <BellIcon aria-hidden="true" />
//                 Notifications
//               </DropdownMenuItem>
//             </DropdownMenuGroup>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem>
//               <LogOutIcon aria-hidden="true" />
//               Log out
//               <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       </SidebarMenuItem>
//     </SidebarMenu>
//   );
// }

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

  const activeHref = location.pathname;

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
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  {config.brand.charAt(0)}
                </span>
                <span className="truncate font-semibold">{config.brand}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {config.navigation.map((group) => (
            <NavGroup
              key={group.label}
              label={group.label}
              items={group.items}
              activeHref={activeHref}
              onNavigate={handleNavigate}
            />
          ))}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">
                <Avatar size="sm">
                  <AvatarFallback>{config.user.initials}</AvatarFallback>
                </Avatar>

                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">
                    {config.user.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {config.user.email}
                  </span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur-sm">
          <SidebarTrigger />

          <Separator orientation="vertical" className="h-4" />

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="max-sm:hidden">
                <BreadcrumbPage>{config.brand}</BreadcrumbPage>
              </BreadcrumbItem>

              <BreadcrumbSeparator className="max-sm:hidden" />

              <BreadcrumbItem>
                <BreadcrumbPage>{findTitle(config, activeHref)}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

// function AppShellPlaceholder() {
//   return (
//     <>
//       <div className="grid gap-4 sm:grid-cols-3">
//         {[0, 1, 2].map((index) => (
//           <div
//             key={index}
//             className="aspect-video rounded-xl border border-dashed border-border bg-muted/40"
//           />
//         ))}
//       </div>
//       <div className="min-h-64 flex-1 rounded-xl border border-dashed border-border bg-muted/40" />
//     </>
//   );
// }

export { AppShellBlock };
