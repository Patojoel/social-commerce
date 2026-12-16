import * as React from "react";
import {
  BellIcon,
  ChevronsUpDownIcon,
  LogOutIcon,
  UserIcon,
} from "lucide-react";

import { NotificationsSheet } from "@/components/ui/app-shell/notifications-sheet";
import type {
  AppShellNotification,
  AppShellUser,
} from "@/components/ui/app-shell/types";
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";

interface UserMenuProps {
  user: AppShellUser;
  notifications: AppShellNotification[];
  onReadNotification: (notificationId: string) => void;
  onReadAllNotifications: () => void;
  onAccount: () => void;
  onLogout: () => void;
}

export function UserMenu({
  user,
  notifications,
  onReadNotification,
  onReadAllNotifications,
  onAccount,
  onLogout,
}: UserMenuProps) {
  const { formatMessage } = useI8nConverter();
  const { setOpenMobile } = useSidebar();
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" tooltip={user.name} />}
          >
            <Avatar size="sm" className="group-data-[collapsible=icon]:mx-auto">
              <AvatarFallback>{user.initials}</AvatarFallback>
              {unreadCount > 0 ? <AvatarBadge /> : null}
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs/4 text-muted-foreground">
                {user.email}
              </span>
            </span>
            <ChevronsUpDownIcon
              aria-hidden="true"
              className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-56" side="top" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate">
                {user.email}
              </DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {
                  setOpenMobile(false);
                  onAccount();
                }}
              >
                <UserIcon aria-hidden="true" />
                {formatMessage({ id: "appShell.account" })}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsNotificationsOpen(true)}>
                <BellIcon aria-hidden="true" />
                {formatMessage({ id: "appShell.notifications" })}
                {unreadCount > 0 ? (
                  <Badge className="ml-auto">{unreadCount}</Badge>
                ) : null}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                setOpenMobile(false);
                onLogout();
              }}
            >
              <LogOutIcon aria-hidden="true" />
              {formatMessage({ id: "appShell.logout" })}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <NotificationsSheet
          open={isNotificationsOpen}
          onOpenChange={setIsNotificationsOpen}
          notifications={notifications}
          onRead={onReadNotification}
          onReadAll={onReadAllNotifications}
        />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
