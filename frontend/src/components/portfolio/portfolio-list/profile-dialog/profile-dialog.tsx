import {
  Dialog,
  DialogContent,
  DialogDescription,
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
    // Sync draft only when opening so background user refetches don't clobber edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const changeProfileAvatar = (url: string) => {
    setProfileUrl(url);
    setIsAvatarDialogPage(false);
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isAvatarDialogPage ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Back to profile"
                  onClick={() => setIsAvatarDialogPage(false)}
                >
                  <ArrowLeft />
                </Button>
                Change Avatar
              </>
            ) : (
              "Profile Settings"
            )}
          </DialogTitle>
          <DialogDescription>
            {isAvatarDialogPage
              ? "Select an avatar for your HodlHub profile."
              : "Update your display name and profile avatar."}
          </DialogDescription>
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
