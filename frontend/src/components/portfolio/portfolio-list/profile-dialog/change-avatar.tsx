import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { useState } from "react";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { avatarUrls } from "./avatar-assets";
import { cn } from "@/lib/utils";

export function ChangeAvatar({
  changeProfileAvatar,
  avatarUrl,
}: {
  changeProfileAvatar: (url: string) => void;
  avatarUrl: string;
}) {
  const [avatar, setAvatar] = useState(avatarUrl);

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Select an avatar for your HodlHub profile.
      </p>

      <div className="flex justify-center">
        <AvatarWithSkeleton
          className="size-16"
          alt="Selected Profile Avatar"
          src={avatar}
        />
      </div>

      <div className="grid grid-cols-5 justify-items-center gap-3">
        {avatarUrls.map((url) => (
          <button
            key={url}
            type="button"
            onClick={() => setAvatar(url)}
            className={cn(
              "rounded-full p-0.5 transition-transform hover:scale-105",
              avatar === url &&
                "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
          >
            <AvatarWithSkeleton
              className="size-12"
              alt="Avatar option"
              src={url}
            />
          </button>
        ))}
      </div>

      <DialogFooter>
        <Button
          type="button"
          onClick={() => changeProfileAvatar(avatar)}
          className="w-full"
        >
          Apply Avatar
        </Button>
      </DialogFooter>
    </div>
  );
}
