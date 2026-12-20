import { useState } from "react";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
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
import { LOGOUT_URL } from "@/lib/api";
import { useAuthContext } from "@/lib/use-auth-context";
import { useQueryClient } from "@tanstack/react-query";
import ProfileDialog from "./profile-dialog/profile-dialog";
import { toast } from "sonner";

export default function AccountActions() {
  const { refetchUser, data } = useAuthContext();
  const queryClient = useQueryClient();
  const [profileOpen, setProfileOpen] = useState(false);

  const logout = async () => {
    try {
      const response = await fetch(LOGOUT_URL, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        queryClient.clear();
        refetchUser();
        toast.success("Logged out");
      } else {
        toast.error("Failed to log out");
      }
    } catch {
      toast.error("Failed to log out");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            size="lg"
            className="w-full gap-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
          >
            <AvatarWithSkeleton
              className="size-7 shrink-0"
              alt={data.name}
              src={data.avatar}
            />
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate font-medium">{data.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {data.email}
              </span>
            </div>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="top"
          align="start"
          className="w-56"
        >
          <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
            <AvatarWithSkeleton
              className="size-8 shrink-0"
              alt={data.name}
              src={data.avatar}
            />
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium text-foreground">
                {data.name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {data.email}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
            <Settings className="size-4" />
            Profile Settings
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={logout}>
            <LogOut className="size-4" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}
