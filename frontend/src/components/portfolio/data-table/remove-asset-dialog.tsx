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
import { GlobalContext } from "@/pages/portfolio";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ErrorResponse } from "@/components/home/header/header-types.ts";

const removeAsset = async (portfolioId: number, assetTicker: string) => {
  const response = await fetch(
    `${PORTFOLIO_URL}/${portfolioId}/${assetTicker}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );
  if (!response.ok) {
    const { message }: ErrorResponse = await response.json();
    const errorMessage = message ? message : "Something went wrong!";
    console.error("Failed to remove asset!");
    throw Error(errorMessage);
  }
};

export default function RemoveAssetDialog({
  assetTicker,
  onClose,
  ...buttonProps
}: {
  assetTicker: string;
  onClose?: () => void;
} & React.ComponentProps<typeof Button>) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { portfolio } = useContext(GlobalContext);

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError, reset } = useMutation({
    mutationFn: () => removeAsset(portfolio?.id as number, assetTicker),
    onSuccess: () => {
      handleOpenChange(false);
      toast.warning("Asset has been removed");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["historyChart"] });
    },
  });

  useEffect(() => {
    return reset;
  }, [isDialogOpen]);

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
          aria-label={`Remove Asset ${assetTicker}`}
          {...buttonProps}
        >
          <Trash2 size={18} className="mr-4" />
          Remove
        </Button>
      </DialogTrigger>
      <DialogContent className="flex flex-col items-center gap-4 p-8 pt-12">
        <DialogTitle className="sr-only">Remove Asset</DialogTitle>
        <TriangleAlert className="text-destructive" size={40} />

        <p className="text-xl">{`Remove ${assetTicker}?`}</p>
        <p className="mb-4 text-center text-sm text-muted-foreground">
          All transactions associated with this coin will be removed.
        </p>
        <Button
          disabled={isPending}
          variant="destructive"
          className="w-full"
          aria-label={`Remove Asset ${assetTicker}`}
          onClick={() => mutate()}
        >
          {isPending ? <Loader2 className="animate-spin" /> : "Remove"}
        </Button>
        <DialogClose asChild>
          <Button
            variant="secondary"
            className="w-full"
            aria-label={`Cancel Asset ${assetTicker} removal`}
            onClick={() => handleOpenChange(false)}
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
