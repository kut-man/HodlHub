import { useState } from "react";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { apiFetch, LOGOUT_URL } from "@/lib/api";
import { useAuthContext } from "@/lib/use-auth-context";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import ProfileDialog from "./profile-dialog/profile-dialog";
import { toast } from "sonner";

function UserIdentity({
  name,
  email,
  avatar,
  hideTextOnCollapse = false,
}: {
  name: string;
  email: string;
  avatar: string;
  hideTextOnCollapse?: boolean;
}) {
  return (
    <>
      <AvatarWithSkeleton className="size-7" alt={name || "User"} src={avatar} />
      <div
        className={cn(
          "grid min-w-0 flex-1 text-left text-sm leading-tight",
          hideTextOnCollapse && "group-data-[collapsible=icon]:hidden"
        )}
      >
        <span className="truncate font-medium text-foreground">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </div>
    </>
  );
}

export default function AccountActions({ compact = false }: { compact?: boolean }) {
  const { refetchUser, data } = useAuthContext();
  const queryClient = useQueryClient();
  const [profileOpen, setProfileOpen] = useState(false);

  const logout = async () => {
    try {
      await apiFetch(LOGOUT_URL, {
        method: "POST",
        fallbackError: "Failed to log out",
      });
      queryClient.clear();
      refetchUser();
      toast.success("Logged out");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to log out");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {compact ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Account menu"
            >
              <AvatarWithSkeleton
                className="size-7"
                alt={data.name || "User"}
                src={data.avatar}
              />
            </Button>
          ) : (
            <SidebarMenuButton
              size="lg"
              tooltip={data.name || "Account"}
              aria-label="Account menu"
              className="w-full gap-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <UserIdentity
                name={data.name}
                email={data.email}
                avatar={data.avatar}
                hideTextOnCollapse
              />
              <ChevronsUpDown className="shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={compact ? "bottom" : "top"}
          align={compact ? "end" : "start"}
          className="w-56"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
              <UserIdentity
                name={data.name}
                email={data.email}
                avatar={data.avatar}
              />
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
              <Settings />
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={logout}>
              <LogOut />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}
