import { useState } from "react";
import { FolderPlus, Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { PortfolioDialog } from "./portfolio-dialog";

export function PortfolioListEmptyState() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <EmptyState
      className="max-w-lg"
      icon={<FolderPlus />}
      title="Create your first portfolio"
      description="Track balances, allocation, and profit & loss across your crypto holdings in one place."
      action={
        <PortfolioDialog
          trigger={
            <Button type="button">
              <Plus data-icon="inline-start" />
              Create Portfolio
            </Button>
          }
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
        />
      }
    />
  );
}
