import { useState } from "react";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { apiFetch, LOGOUT_URL } from "@/lib/api";
import { useAuthContext } from "@/lib/use-auth-context";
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
        className={
          hideTextOnCollapse
            ? "grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden"
            : "grid min-w-0 flex-1 text-left text-sm leading-tight"
        }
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
              <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={compact ? "bottom" : "top"}
          align={compact ? "end" : "start"}
          className="w-56"
        >
          <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
            <UserIdentity
              name={data.name}
              email={data.email}
              avatar={data.avatar}
            />
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
            <Settings className="size-4" />
            Profile Settings
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={logout}>
            <LogOut className="size-4" />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}
