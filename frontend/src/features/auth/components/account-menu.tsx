import { useState } from "react";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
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
import AvatarWithSkeleton from "@/components/shared/image-avatar";
import { apiFetch, LOGOUT_URL } from "@/lib/api-client";
import { useAuthContext } from "@/features/auth/context";
import { cn } from "cn";
import { useQueryClient } from "@tanstack/react-query";
import ProfileDialog from "@/features/profile/components/profile-dialog";
import { toast } from "sonner";

function UserIdentity({
  name,
  email,
  avatar,
  fadeOnCollapse = false,
}: {
  name: string;
  email: string;
  avatar: string;
  fadeOnCollapse?: boolean;
}) {
  return (
    <>
      <AvatarWithSkeleton
        className="size-8"
        alt={name || "User"}
        src={avatar}
      />
      <div
        className={cn(
          "grid flex-1 text-left text-sm leading-tight",
          fadeOnCollapse &&
            "transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0"
        )}
      >
        <span className="truncate font-medium text-foreground">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </div>
    </>
  );
}

export default function AccountActions() {
  const { refetchUser, data } = useAuthContext();
  const { setOpenMobile } = useSidebar();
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
          <SidebarMenuButton
            size="lg"
            aria-label="Account menu"
            className="group-data-[collapsible=icon]:rounded-full data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <UserIdentity
              name={data.name}
              email={data.email}
              avatar={data.avatar}
              fadeOnCollapse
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
              <UserIdentity
                name={data.name}
                email={data.email}
                avatar={data.avatar}
              />
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={() => {
                setOpenMobile(false);
                setProfileOpen(true);
              }}
            >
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
