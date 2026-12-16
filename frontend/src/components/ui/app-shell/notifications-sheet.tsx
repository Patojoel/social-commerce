import type { AppShellNotification } from "@/components/ui/app-shell/types";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";
import { cn } from "@/shared/lib/utils";

interface NotificationsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notifications: AppShellNotification[];
  onRead: (notificationId: string) => void;
  onReadAll: () => void;
}

export function NotificationsSheet({
  open,
  onOpenChange,
  notifications,
  onRead,
  onReadAll,
}: NotificationsSheetProps) {
  const { formatMessage, formatRelativeTime } = useI8nConverter();

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            {formatMessage({ id: "appShell.notifications" })}
          </SheetTitle>
          <SheetDescription>
            {formatMessage({
              id: "appShell.unreadCount",
              values: { count: unreadCount },
            })}
          </SheetDescription>
        </SheetHeader>

        <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <button
                type="button"
                className="flex w-full items-start gap-3 rounded-md p-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => onRead(notification.id)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    notification.read ? "bg-transparent" : "bg-primary",
                  )}
                />
                <span className="flex min-w-0 flex-col">
                  <span className={cn(!notification.read && "font-semibold")}>
                    {formatMessage({ id: notification.titleId })}
                    {notification.read ? null : (
                      <span className="sr-only">
                        {" "}
                        ({formatMessage({ id: "appShell.unread" })})
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground">
                    {formatMessage({ id: notification.descriptionId })}
                  </span>
                  <span className="text-muted-foreground">
                    {formatRelativeTime(
                      notification.time.value,
                      notification.time.unit,
                      { numeric: "auto" },
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <SheetFooter>
          <Button
            variant="outline"
            disabled={unreadCount === 0}
            onClick={onReadAll}
          >
            {formatMessage({ id: "appShell.readAll" })}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
