import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { LOGOUT_URL } from "@/lib/api";
import { useAuthContext } from "@/lib/use-auth-context";
import { useQueryClient } from "@tanstack/react-query";
import ProfileDialog from "./profile-dialog/profile-dialog";
import { useState } from "react";
import { toast } from "sonner";
import { SidebarMenuButton } from "@/components/ui/sidebar.tsx";

export default function AccountActions() {
  const { refetchUser, data } = useAuthContext();
  const queryClient = useQueryClient();
  const [openPopover, setOpenPopover] = useState(false);

  const logout = async () => {
    try {
      const response = await fetch(LOGOUT_URL, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        queryClient.clear();
        refetchUser();
        toast.success("Logged out successfully!");
      } else {
        console.error("Logout failed");
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <Popover onOpenChange={(open) => setOpenPopover(open)} open={openPopover}>
      <PopoverTrigger asChild>
        <SidebarMenuButton className="h-12 w-full">
          <AvatarWithSkeleton
            className="size-8"
            alt="Avatar"
            src={data.avatar}
          />
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{data.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {data.email}
            </span>
          </div>
        </SidebarMenuButton>
      </PopoverTrigger>
      <PopoverContent
        className="gap-0 p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex w-full items-center justify-start">
          <AvatarWithSkeleton
            className="m-2 h-10 w-10"
            alt="Avatar"
            src={data.avatar}
          />
          <div className="flex min-w-0 flex-col items-start justify-start">
            <span className="truncate text-left text-sm font-medium">
              {data.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {data.email}
            </span>
          </div>
        </div>
        <Separator orientation="horizontal" />
        <div className="flex w-full flex-col">
          <ProfileDialog onClose={() => setOpenPopover(false)} />
          <Button
            onClick={logout}
            variant="ghost"
            className="w-full justify-start"
          >
            Log out
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
