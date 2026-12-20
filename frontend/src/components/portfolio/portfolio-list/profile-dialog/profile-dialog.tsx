import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EditProfile } from "./edit-profile";
import { useEffect, useState } from "react";
import { ChangeAvatar } from "./change-avatar";
import { useAuthContext } from "@/lib/use-auth-context";
import { ArrowLeft } from "lucide-react";

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProfileDialog({
  open,
  onOpenChange,
}: ProfileDialogProps) {
  const { data } = useAuthContext();
  const [isAvatarDialogPage, setIsAvatarDialogPage] = useState(false);
  const [profileUrl, setProfileUrl] = useState(data.avatar);
  const [profileName, setProfileName] = useState(data.name);

  useEffect(() => {
    if (open) {
      setIsAvatarDialogPage(false);
      setProfileUrl(data.avatar);
      setProfileName(data.name);
    }
  }, [open, data.avatar, data.name]);

  const changeProfileAvatar = (url: string) => {
    setProfileUrl(url);
    setIsAvatarDialogPage(false);
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isAvatarDialogPage ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Back to profile"
                  onClick={() => setIsAvatarDialogPage(false)}
                >
                  <ArrowLeft className="size-4" />
                </Button>
                Change Avatar
              </>
            ) : (
              "Profile Settings"
            )}
          </DialogTitle>
        </DialogHeader>
        {isAvatarDialogPage ? (
          <ChangeAvatar
            avatarUrl={profileUrl}
            changeProfileAvatar={changeProfileAvatar}
          />
        ) : (
          <EditProfile
            formData={{ profileUrl, profileName }}
            onNameChange={setProfileName}
            onProfileEdit={() => onOpenChange(false)}
            changeCurrentDialogPage={() => setIsAvatarDialogPage(true)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
