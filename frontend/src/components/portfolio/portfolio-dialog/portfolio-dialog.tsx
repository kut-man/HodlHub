import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ChangeAvatar } from "./change-avatar";
import { UpsertPortfolio } from "./upsert-portfolio";
import { useContext, useEffect, useState } from "react";
import { avatarBackground, type AvatarValues, emojis } from "./avatar-assets";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalContext } from "@/lib/portfolio-context";

function createRandomAvatar(): AvatarValues {
  return {
    color:
      avatarBackground[Math.floor(Math.random() * avatarBackground.length)],
    avatar: emojis[Math.floor(Math.random() * emojis.length)],
  };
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
  const { portfolio } = useContext(GlobalContext);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isDialogOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const [isAvatarDialogPage, setIsAvatarDialogPage] = useState(false);
  const [portfolioName, setPortfolioName] = useState("");
  const [portfolioIcon, setPortfolioIcon] = useState<AvatarValues>(() =>
    createRandomAvatar()
  );

  useEffect(() => {
    if (isDialogOpen) {
      setIsAvatarDialogPage(false);
      if (editPortfolio && portfolio) {
        setPortfolioName(portfolio.name);
        setPortfolioIcon({ color: portfolio.color, avatar: portfolio.avatar });
      } else {
        setPortfolioName("");
        setPortfolioIcon(createRandomAvatar());
      }
    }
    // Reset only when dialog opens, not on background portfolio query refetches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDialogOpen, editPortfolio]);

  const handleOpenChange = (open: boolean) => {
    if (!isControlled) setUncontrolledOpen(open);
    controlledOnOpenChange?.(open);
    if (!open && onClose) onClose();
  };

  const changeProfileAvatar = (avatarProperties: AvatarValues) => {
    setPortfolioIcon(avatarProperties);
    setIsAvatarDialogPage(false);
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
            onPortfolioCreate={() => handleOpenChange(false)}
            iconProperties={portfolioIcon}
            changeCurrentDialogPage={() => setIsAvatarDialogPage(true)}
            portfolioName={portfolioName}
            setPortfolioName={setPortfolioName}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
