import { type ReactNode, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  PORTFOLIO_COLORS,
  PORTFOLIO_EMOJIS,
} from "@/features/portfolio/constants";
import type {
  PortfolioInput,
  PortfolioSummary,
} from "@/features/portfolio/types";
import { PortfolioAvatarPicker } from "./portfolio-avatar-picker";
import { PortfolioForm } from "./portfolio-form";

function getRandomItem<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function getInitialDraft(portfolio?: PortfolioSummary): PortfolioInput {
  return portfolio
    ? {
        name: portfolio.name,
        color: portfolio.color,
        avatar: portfolio.avatar,
      }
    : {
        name: "",
        color: getRandomItem(PORTFOLIO_COLORS),
        avatar: getRandomItem(PORTFOLIO_EMOJIS),
      };
}

interface PortfolioDialogBodyProps {
  portfolio?: PortfolioSummary;
  onClose: () => void;
}

function PortfolioDialogBody({ portfolio, onClose }: PortfolioDialogBodyProps) {
  const [draft, setDraft] = useState(() => getInitialDraft(portfolio));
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
                aria-label="Back"
                onClick={() => setIsAvatarPickerOpen(false)}
              >
                <ArrowLeft />
              </Button>
              Change Avatar
            </>
          ) : portfolio ? (
            "Edit Portfolio"
          ) : (
            "Create Portfolio"
          )}
        </DialogTitle>
        <DialogDescription>
          {isAvatarPickerOpen
            ? "Pick an accent color and icon for this portfolio."
            : portfolio
              ? "Update your portfolio name or icon."
              : "Organize a separate set of crypto holdings and transactions."}
        </DialogDescription>
      </DialogHeader>
      {isAvatarPickerOpen ? (
        <PortfolioAvatarPicker
          defaultAvatar={draft}
          onApply={(avatarInput) => {
            setDraft({ ...draft, ...avatarInput });
            setIsAvatarPickerOpen(false);
          }}
        />
      ) : (
        <PortfolioForm
          portfolioId={portfolio?.id}
          draft={draft}
          onNameChange={(name) => setDraft({ ...draft, name })}
          onAvatarChangeClick={() => setIsAvatarPickerOpen(true)}
          onSuccess={onClose}
        />
      )}
    </>
  );
}

interface PortfolioDialogProps {
  trigger?: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolio?: PortfolioSummary;
}

export function PortfolioDialog({
  trigger,
  open,
  onOpenChange,
  portfolio,
}: PortfolioDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <PortfolioDialogBody
          portfolio={portfolio}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
