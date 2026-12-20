import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { useContext, useEffect, useState } from "react";
import { Loader2, Trash2, TriangleAlert } from "lucide-react";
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
    const errorMessage = message ? message : "Something went wrong!";
    console.error("Failed to remove portfolio!");
    throw Error(errorMessage);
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
      onClose();
      toast.success("Portfolio removed successfully!");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });

  useEffect(() => {
    return reset;
  }, [open]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setIsDialogOpen(false);
      if (onClose) {
        onClose();
      }
    } else {
      setIsDialogOpen(true);
    }
  };

  return (
    <Dialog onOpenChange={(open) => handleOpenChange(open)} open={isDialogOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          aria-label={`Remove Portfolio ${portfolio.name}`}
          {...buttonProps}
        >
          <Trash2 size={18} className="mr-4" />
          Remove
        </Button>
      </DialogTrigger>
      <DialogContent className="flex flex-col items-center gap-4 p-8 pt-12">
        <DialogTitle className="sr-only">Remove Portfolio</DialogTitle>
        <TriangleAlert className="text-destructive" size={40} />

        <p className="text-xl">{`Remove ${portfolio.name} portfolio?`}</p>
        <p className="mb-4 text-center text-sm text-muted-foreground">
          All coins and transactions in this portfolio will be removed.
        </p>
        <Button
          disabled={isPending}
          variant="destructive"
          className="w-full"
          aria-label={`Remove Portfolio ${portfolio.name}`}
          onClick={() => mutate()}
        >
          {isPending ? <Loader2 className="animate-spin" /> : "Remove"}
        </Button>
        <DialogClose asChild>
          <Button
            variant="secondary"
            className="w-full"
            aria-label={`Cancel Portfolio ${portfolio.name} removal`}
            onClick={() => onClose()}
          >
            Cancel
          </Button>
        </DialogClose>

        {isError && (
          <p className="text-xs text-destructive">{error.message}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
