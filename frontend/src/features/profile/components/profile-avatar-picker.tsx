import { useState } from "react";
import { cn } from "cn";
import { ImageAvatar } from "@/components/shared/image-avatar";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { PROFILE_AVATAR_URLS } from "@/features/profile/constants";

interface ProfileAvatarPickerProps {
  defaultAvatar: string;
  onApply: (avatar: string) => void;
}

export function ProfileAvatarPicker({
  defaultAvatar,
  onApply,
}: ProfileAvatarPickerProps) {
  const [selectedAvatar, setSelectedAvatar] = useState(defaultAvatar);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-center">
        <ImageAvatar
          className="size-16"
          alt="Selected Profile Avatar"
          src={selectedAvatar}
        />
      </div>

      <div className="grid grid-cols-5 justify-items-center gap-3">
        {PROFILE_AVATAR_URLS.map((url, index) => (
          <Button
            key={url}
            type="button"
            variant="ghost"
            aria-label={`Select avatar ${index + 1}`}
            aria-pressed={selectedAvatar === url}
            onClick={() => setSelectedAvatar(url)}
            className={cn(
              "size-auto rounded-full p-0.5 transition-transform hover:scale-105 hover:bg-transparent",
              selectedAvatar === url &&
                "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
          >
            <ImageAvatar
              className="size-12"
              alt={`Avatar option ${index + 1}`}
              src={url}
            />
          </Button>
        ))}
      </div>

      <DialogFooter>
        <Button
          type="button"
          onClick={() => onApply(selectedAvatar)}
          className="w-full"
        >
          Apply Avatar
        </Button>
      </DialogFooter>
    </div>
  );
}
