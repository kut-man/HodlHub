import { useContext, useState } from "react";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiFetch, PORTFOLIO_URL } from "@/lib/api";
import { GlobalContext } from "@/lib/portfolio-context";
import PortfolioDialog from "../portfolio-dialog/portfolio-dialog";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";

export function PortfolioActions() {
  const { portfolio } = useContext(GlobalContext);
  const [editOpen, setEditOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  if (!portfolio) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            data-testid="portfolio-actions-menu-trigger"
            variant="outline"
            size="icon-sm"
            aria-label="Portfolio actions"
          >
            <Ellipsis className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            Edit Portfolio
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setRemoveOpen(true)}
          >
            <Trash2 className="size-4" />
            Remove Portfolio
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <PortfolioDialog
        editPortfolio
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <ConfirmDestructiveDialog
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        title={`Remove ${portfolio.name}?`}
        description="This permanently deletes the portfolio and all coins and transactions inside it. This action cannot be undone."
        confirmLabel="Remove Portfolio"
        successMessage="Portfolio removed"
        invalidateKeys={[["portfolio"], ["historyChart"]]}
        onConfirm={() =>
          apiFetch(`${PORTFOLIO_URL}/${portfolio.id}`, {
            method: "DELETE",
            fallbackError: "Failed to remove portfolio",
          })
        }
      />
    </>
  );
}
