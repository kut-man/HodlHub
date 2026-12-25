import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { User } from "@/features/user/types";
import { UserAvatarPicker } from "./user-avatar-picker";
import { UserForm } from "./user-form";

interface UserDialogBodyProps {
  user: User;
  onClose: () => void;
}

function UserDialogBody({ user, onClose }: UserDialogBodyProps) {
  const [draft, setDraft] = useState(user);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          {isAvatarPickerOpen ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Back to profile"
                onClick={() => setIsAvatarPickerOpen(false)}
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
          {isAvatarPickerOpen
            ? "Select an avatar for your HodlHub profile."
            : "Update your display name and profile avatar."}
        </DialogDescription>
      </DialogHeader>
      {isAvatarPickerOpen ? (
        <UserAvatarPicker
          defaultAvatar={draft.avatar}
          onApply={(avatar) => {
            setDraft({ ...draft, avatar });
            setIsAvatarPickerOpen(false);
          }}
        />
      ) : (
        <UserForm
          user={draft}
          onNameChange={(name) => setDraft({ ...draft, name })}
          onAvatarChangeClick={() => setIsAvatarPickerOpen(true)}
          onSuccess={onClose}
        />
      )}
    </>
  );
}

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
}

export function UserDialog({ open, onOpenChange, user }: UserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <UserDialogBody user={user} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
