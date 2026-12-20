import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { useState } from "react";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { avatarUrls } from "./avatar-assets";
import { CloudUpload } from "lucide-react";

export function ChangeAvatar({
  changeProfileAvatar,
  avatarUrl,
}: {
  changeProfileAvatar: (url: string) => void;
  avatarUrl: string;
}) {
  const [avatar, setAvatar] = useState(avatarUrl);
  return (
    <>
      <p className="text-gray-500">
        Let's face it, we're all good lookin' people 😎 so upload your best
        profile photo. You can also redeem avatars from our Rewards page.
      </p>
      <p>Custom Avatar</p>
      <div className="flex w-full flex-col gap-8">
        <div className="flex w-full items-center justify-start gap-4">
          <AvatarWithSkeleton
            className="h-16 w-16"
            alt="Profile Avatar"
            src={avatar}
          />
          <Button>
            <CloudUpload size={18} className="mr-2" />
            Upload
          </Button>
        </div>

        <div className="flex flex-wrap justify-between gap-y-6">
          {avatarUrls.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => setAvatar(url)}
              className="rounded-full"
            >
              <AvatarWithSkeleton
                className={`h-14 w-14 border-2 ${
                  avatar === url ? "border-primary" : "border-transparent"
                }`}
                alt="Your Avatar"
                src={url}
              />
            </button>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button
          onClick={() => changeProfileAvatar(avatar)}
          className="w-full"
          size="lg"
          type="submit"
        >
          Save
        </Button>
      </DialogFooter>
    </>
  );
}
