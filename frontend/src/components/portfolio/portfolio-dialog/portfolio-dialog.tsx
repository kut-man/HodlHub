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
import { useContext, useState } from "react";
import { avatarBackground, type AvatarValues, emojis } from "./avatar-assets";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalContext } from "@/pages/portfolio";

export default function PortfolioDialog({
  editPortfolio,
  onClose,
  ...buttonProps
}: {
  editPortfolio?: boolean;
  onClose?: () => void;
} & React.ComponentProps<typeof Button>) {
  const [isAvatarDialogPage, setIsAvatarDialogPage] = useState(false);
  const { portfolio } = useContext(GlobalContext);
  const [portfolioName, setPortfolioName] = useState(portfolio?.name || "");
  const [portfolioIcon, setPortfolioIcon] = useState<AvatarValues>(
    editPortfolio && portfolio
      ? { color: portfolio.color, avatar: portfolio.avatar }
      : {
          color:
            avatarBackground[
              Math.floor(Math.random() * avatarBackground.length)
            ],
          avatar: emojis[Math.floor(Math.random() * emojis.length)],
        }
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const changeProfileAvatar = (avatarProperties: AvatarValues) => {
    setPortfolioIcon(avatarProperties);
    setIsAvatarDialogPage(false);
  };

  const toggleDialog = (open: boolean) => {
    if (open) {
      setIsAvatarDialogPage(false);
      if (editPortfolio && portfolio) {
        setPortfolioName(portfolio.name);
        setPortfolioIcon({ color: portfolio.color, avatar: portfolio.avatar });
      }
    }
    if (!open && onClose) onClose();
    setIsDialogOpen(open);
  };

  const changeCurrentDialogPage = () => {
    setIsAvatarDialogPage((prev) => !prev);
  };

  return (
    <Dialog onOpenChange={toggleDialog} open={isDialogOpen}>
      <DialogTrigger asChild>
        <Button
          aria-label={editPortfolio ? "Edit Portfolio" : "Create Portfolio"}
          {...buttonProps}
        >
          {editPortfolio ? (
            <>
              <Pencil className="size-4" />
              Edit Portfolio
            </>
          ) : (
            <>
              <Plus className="size-4" />
              Create Portfolio
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isAvatarDialogPage ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Back"
                  onClick={changeCurrentDialogPage}
                >
                  <ArrowLeft className="size-4" />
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
            onPortfolioCreate={() => {
              setIsDialogOpen(false);
              if (onClose) onClose();
            }}
            iconProperties={portfolioIcon}
            changeCurrentDialogPage={changeCurrentDialogPage}
            portfolioName={portfolioName}
            setPortfolioName={setPortfolioName}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
