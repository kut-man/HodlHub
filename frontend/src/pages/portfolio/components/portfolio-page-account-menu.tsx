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
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { useAuthLogout } from "@/features/auth/hooks/use-auth-logout";
import type { User } from "@/features/user/types";

interface AccountIdentityProps {
  user: User;
  className?: string;
}

function AccountIdentity({ user, className }: AccountIdentityProps) {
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

interface PortfolioPageAccountMenuProps {
  user: User;
  onSettingsClick: () => void;
}

export function PortfolioPageAccountMenu({
  user,
  onSettingsClick,
}: PortfolioPageAccountMenuProps) {
  const { mutate: logout } = useAuthLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          aria-label="Account menu"
          className="group-data-[collapsible=icon]:rounded-full data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <AccountIdentity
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
            <AccountIdentity user={user} />
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={onSettingsClick}>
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
  );
}
