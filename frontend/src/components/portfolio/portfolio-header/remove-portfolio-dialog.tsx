import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useContext, useEffect, useState } from "react";
import { AlertCircle, Loader2, Trash2 } from "lucide-react";
import { PORTFOLIO_URL } from "@/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { GlobalContext } from "@/pages/portfolio";
import { toast } from "sonner";
import type { ErrorResponse } from "@/components/home/header/header-types.ts";

const removePortfolio = async (portfolioId: number) => {
  const response = await fetch(`${PORTFOLIO_URL}/${portfolioId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!response.ok) {
    const { message }: ErrorResponse = await response.json();
    throw Error(message || "Failed to remove portfolio");
  }
};

export default function RemovePortfolioDialog({
  onClose,
  ...buttonProps
}: {
  onClose: () => void;
} & React.ComponentProps<typeof Button>) {
  const { portfolio } = useContext(GlobalContext) as {
    portfolio: { id: number; name: string };
  };
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError, reset } = useMutation({
    mutationFn: () => removePortfolio(portfolio.id),
    onSuccess: () => {
      setIsDialogOpen(false);
      onClose();
      toast.success("Portfolio removed");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });

  useEffect(() => {
    return reset;
  }, [isDialogOpen, reset]);

  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open && onClose) {
      onClose();
    }
  };

  return (
    <Dialog onOpenChange={handleOpenChange} open={isDialogOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          aria-label={`Remove Portfolio ${portfolio.name}`}
          {...buttonProps}
        >
          <Trash2 className="size-4" />
          Remove
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Remove {portfolio.name}?</DialogTitle>
          <DialogDescription>
            This permanently deletes the portfolio and all coins and
            transactions inside it. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {isError ? (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              aria-label={`Cancel Portfolio ${portfolio.name} removal`}
              onClick={onClose}
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={isPending}
            variant="destructive"
            aria-label={`Remove Portfolio ${portfolio.name}`}
            onClick={() => mutate()}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "Remove Portfolio"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
