import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ChangeAvatar } from "./portfolio-avatar-picker";
import { UpsertPortfolio } from "./portfolio-form";
import { useState } from "react";
import {
  avatarBackground,
  type AvatarValues,
  emojis,
} from "@/features/portfolios/constants";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePortfolioContext } from "@/features/portfolios/context";

function createRandomAvatar(): AvatarValues {
  return {
    color:
      avatarBackground[Math.floor(Math.random() * avatarBackground.length)],
    avatar: emojis[Math.floor(Math.random() * emojis.length)],
  };
}

function PortfolioDialogBody({
  editPortfolio,
  onCloseDialog,
}: {
  editPortfolio?: boolean;
  onCloseDialog: () => void;
}) {
  const { portfolio } = usePortfolioContext();
  const [isAvatarDialogPage, setIsAvatarDialogPage] = useState(false);
  const [portfolioName, setPortfolioName] = useState(() =>
    editPortfolio && portfolio ? portfolio.name : ""
  );
  const [portfolioIcon, setPortfolioIcon] = useState<AvatarValues>(() =>
    editPortfolio && portfolio
      ? { color: portfolio.color, avatar: portfolio.avatar }
      : createRandomAvatar()
  );

  const changeProfileAvatar = (avatarProperties: AvatarValues) => {
    setPortfolioIcon(avatarProperties);
    setIsAvatarDialogPage(false);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          {isAvatarDialogPage ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Back"
                onClick={() => setIsAvatarDialogPage(false)}
              >
                <ArrowLeft />
              </Button>
              Change Avatar
            </>
          ) : editPortfolio ? (
            "Edit Portfolio"
          ) : (
            "Create Portfolio"
          )}
        </DialogTitle>
        <DialogDescription>
          {isAvatarDialogPage
            ? "Pick an accent color and icon for this portfolio."
            : editPortfolio
              ? "Update your portfolio name or icon."
              : "Organize a separate set of crypto holdings and transactions."}
        </DialogDescription>
      </DialogHeader>
      {isAvatarDialogPage ? (
        <ChangeAvatar
          iconProperties={portfolioIcon}
          changeProfileAvatar={changeProfileAvatar}
        />
      ) : (
        <UpsertPortfolio
          editPortfolio={editPortfolio}
          onPortfolioCreate={onCloseDialog}
          iconProperties={portfolioIcon}
          changeCurrentDialogPage={() => setIsAvatarDialogPage(true)}
          portfolioName={portfolioName}
          setPortfolioName={setPortfolioName}
        />
      )}
    </>
  );
}

export default function PortfolioDialog({
  editPortfolio,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onClose,
  ...buttonProps
}: {
  editPortfolio?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
} & React.ComponentProps<typeof Button>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isDialogOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = (open: boolean) => {
    if (!isControlled) setUncontrolledOpen(open);
    controlledOnOpenChange?.(open);
    if (!open && onClose) onClose();
  };

  return (
    <Dialog onOpenChange={handleOpenChange} open={isDialogOpen}>
      {!isControlled ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            aria-label={editPortfolio ? "Edit Portfolio" : "Create Portfolio"}
            {...buttonProps}
          >
            {editPortfolio ? (
              <>
                <Pencil data-icon="inline-start" />
                Edit Portfolio
              </>
            ) : (
              <>
                <Plus data-icon="inline-start" />
                Create Portfolio
              </>
            )}
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <PortfolioDialogBody
          editPortfolio={editPortfolio}
          onCloseDialog={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
