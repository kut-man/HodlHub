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
    throw Error(message || "Failed to remove asset");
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
      toast.success(`${assetTicker} removed from portfolio`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["historyChart"] });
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
          aria-label={`Remove Asset ${assetTicker}`}
          {...buttonProps}
        >
          <Trash2 className="size-4" />
          Remove
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Remove {assetTicker}?</DialogTitle>
          <DialogDescription>
            All transactions associated with {assetTicker} in this portfolio
            will be permanently deleted.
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
              aria-label={`Cancel Asset ${assetTicker} removal`}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={isPending}
            variant="destructive"
            aria-label={`Remove Asset ${assetTicker}`}
            onClick={() => mutate()}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "Remove Asset"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
