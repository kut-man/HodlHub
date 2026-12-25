import { useState } from "react";
import { cn } from "cn";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { toast } from "sonner";
import { ImageAvatar } from "@/components/shared/image-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar";
import { useAuthContext } from "@/features/auth/hooks/use-auth-context";
import { useAuthLogout } from "@/features/auth/hooks/use-auth-logout";
import { UserDialog } from "@/features/user/components/user-dialog";
import type { User } from "@/features/user/types";

interface AuthMenuIdentityProps {
  user: User;
  className?: string;
}

function AuthMenuIdentity({ user, className }: AuthMenuIdentityProps) {
  return (
    <>
      <ImageAvatar
        className="size-8"
        alt={user.name || "User"}
        src={user.avatar}
      />
      <div
        className={cn("grid flex-1 text-left text-sm leading-tight", className)}
      >
        <span className="truncate font-medium text-foreground">
          {user.name}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
    </>
  );
}

export function AuthMenu() {
  const { user } = useAuthContext();
  const { setOpenMobile } = useSidebar();
  const { mutate: logout } = useAuthLogout();
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            size="lg"
            aria-label="Account menu"
            className="group-data-[collapsible=icon]:rounded-full data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <AuthMenuIdentity
              user={user}
              className="transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0"
            />
            <ChevronsUpDown className="ml-auto transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          side="top"
          align="start"
          sideOffset={4}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
              <AuthMenuIdentity user={user} />
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={() => {
                setOpenMobile(false);
                setIsUserDialogOpen(true);
              }}
            >
              <Settings />
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                logout(undefined, {
                  onError: (error) => toast.error(error.message),
                })
              }
            >
              <LogOut />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <UserDialog
        open={isUserDialogOpen}
        onOpenChange={setIsUserDialogOpen}
        user={user}
      />
    </>
  );
}
