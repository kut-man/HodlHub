import { useState } from "react";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePortfolioDelete } from "@/features/portfolio/hooks/use-portfolio-delete";
import type { PortfolioSummary } from "@/features/portfolio/types";
import { PortfolioDialog } from "./portfolio-dialog";

interface PortfolioActionsMenuProps {
  portfolio: PortfolioSummary;
}

export function PortfolioActionsMenu({ portfolio }: PortfolioActionsMenuProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutate, isPending, error, reset } = usePortfolioDelete();

  const handleDeleteDialogOpenChange = (open: boolean) => {
    setIsDeleteDialogOpen(open);
    if (!open) reset();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              data-testid="portfolio-actions-menu-trigger"
              variant="outline"
              size="icon-sm"
              aria-label="Portfolio actions"
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
              <Pencil />
              Edit Portfolio
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 />
              Remove Portfolio
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <PortfolioDialog
        portfolio={portfolio}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={handleDeleteDialogOpenChange}
        title={`Remove ${portfolio.name}?`}
        description="This permanently deletes the portfolio and all coins and transactions inside it. This action cannot be undone."
        confirmLabel="Remove Portfolio"
        isPending={isPending}
        errorMessage={error?.message}
        onConfirm={() =>
          mutate(portfolio.id, {
            onSuccess: () => handleDeleteDialogOpenChange(false),
          })
        }
      />
    </>
  );
}
