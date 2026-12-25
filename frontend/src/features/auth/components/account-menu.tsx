import { useState } from "react";
import { cn } from "cn";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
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
import { useLogoutUser } from "@/features/auth/hooks/use-logout-user";
import { ProfileDialog } from "@/features/profile/components/profile-dialog";
import type { User } from "@/features/profile/types";

interface UserIdentityProps {
  user: User;
  className?: string;
}

function UserIdentity({ user, className }: UserIdentityProps) {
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

export function AccountMenu() {
  const { user } = useAuthContext();
  const { setOpenMobile } = useSidebar();
  const { mutate: logout } = useLogoutUser();
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            size="lg"
            aria-label="Account menu"
            className="group-data-[collapsible=icon]:rounded-full data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <UserIdentity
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
              <UserIdentity user={user} />
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={() => {
                setOpenMobile(false);
                setIsProfileDialogOpen(true);
              }}
            >
              <Settings />
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => logout()}>
              <LogOut />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <ProfileDialog
        open={isProfileDialogOpen}
        onOpenChange={setIsProfileDialogOpen}
        user={user}
      />
    </>
  );
}
