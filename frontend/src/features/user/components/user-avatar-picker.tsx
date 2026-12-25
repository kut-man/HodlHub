import { useState } from "react";
import { cn } from "cn";
import { ImageAvatar } from "@/components/shared/image-avatar";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

const AVATAR_URLS = [
  "https://s3.coinmarketcap.com/static/img/portraits/6135b2142e7df555d9eadb5a.png",
  "https://s3.coinmarketcap.com/static/img/portraits/6135b24d951ca44aa49c8e7d.png",
  "https://s3.coinmarketcap.com/static/img/portraits/61b9aaca1d79d0637758fdeb.png",
  "https://s3.coinmarketcap.com/static/img/portraits/61b9aaf1e0de0c0544f5c449.png",
  "https://s3.coinmarketcap.com/static/img/portraits/61b9ab0112c2c70880d53862.png",
  "https://s3.coinmarketcap.com/static/img/portraits/61b9ab0bf5f0fa566713befc.png",
  "https://s3.coinmarketcap.com/static/img/portraits/61b9aae13dc73b45c63adb64.png",
  "https://s3.coinmarketcap.com/static/img/portraits/6135958aa6685729b784ea33.png",
  "https://s3.coinmarketcap.com/static/img/portraits/613595981665312cbd880738.png",
  "https://s3.coinmarketcap.com/static/img/portraits/6135964a41177354c358ccb4.png",
  "https://s3.coinmarketcap.com/static/img/portraits/6135b23411c68f27796aecda.png",
  "https://github.com/shadcn.png",
];

interface UserAvatarPickerProps {
  defaultAvatar: string;
  onApply: (avatar: string) => void;
}

export function UserAvatarPicker({
  defaultAvatar,
  onApply,
}: UserAvatarPickerProps) {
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
        {AVATAR_URLS.map((url, index) => (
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
