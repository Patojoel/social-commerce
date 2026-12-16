import * as React from "react";
import { ChevronsUpDownIcon, PlusIcon } from "lucide-react";

import type { AppShellWorkspace } from "@/components/ui/app-shell/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";

interface WorkspaceSwitcherProps {
  workspaces: AppShellWorkspace[];
  activeWorkspace: AppShellWorkspace;
  onSelect: (workspaceId: string) => void;
  onCreate: (name: string) => void;
}

export function WorkspaceSwitcher({
  workspaces,
  activeWorkspace,
  onSelect,
  onCreate,
}: WorkspaceSwitcherProps) {
  const { formatMessage } = useI8nConverter();
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const nameId = React.useId();

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = String(
      new FormData(event.currentTarget).get("name") ?? "",
    ).trim();

    if (!name) return;

    onCreate(name);
    setIsCreateOpen(false);
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" tooltip={activeWorkspace.name} />
            }
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs/4 font-semibold text-primary-foreground">
              {activeWorkspace.name.charAt(0).toUpperCase()}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">
                {activeWorkspace.name}
              </span>
              <span className="truncate text-xs/4 text-muted-foreground">
                {formatMessage({ id: `appShell.plan.${activeWorkspace.plan}` })}
              </span>
            </span>
            <ChevronsUpDownIcon
              aria-hidden="true"
              className="ml-auto text-muted-foreground"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-56" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                {formatMessage({ id: "appShell.workspaces" })}
              </DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={activeWorkspace.id}
                onValueChange={onSelect}
              >
                {workspaces.map((workspace) => (
                  <DropdownMenuRadioItem
                    key={workspace.id}
                    value={workspace.id}
                    closeOnClick
                  >
                    <span className="truncate">{workspace.name}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setIsCreateOpen(true)}>
              <PlusIcon aria-hidden="true" />
              {formatMessage({ id: "appShell.createWorkspace" })}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent>
            <form className="grid gap-4" onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>
                  {formatMessage({ id: "appShell.createWorkspace" })}
                </DialogTitle>
                <DialogDescription>
                  {formatMessage({ id: "appShell.createWorkspaceDescription" })}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-2">
                <Label htmlFor={nameId}>
                  {formatMessage({ id: "appShell.workspaceName" })}
                </Label>
                <Input
                  id={nameId}
                  name="name"
                  required
                  maxLength={60}
                  autoComplete="off"
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  {formatMessage({ id: "common.cancel" })}
                </Button>
                <Button type="submit">
                  {formatMessage({ id: "common.create" })}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
