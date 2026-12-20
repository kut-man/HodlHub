import { Button } from "@/components/ui/button";
import { useState } from "react";
import RemovePortfolioDialog from "./remove-portfolio-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import PortfolioDialog from "../portfolio-dialog/portfolio-dialog";
import { Ellipsis } from "lucide-react";

export function PortfolioActions() {
  const [openPopover, setOpenPopover] = useState(false);

  return (
    <Popover onOpenChange={setOpenPopover} open={openPopover}>
      <PopoverTrigger asChild>
        <Button
          data-testid="portfolio-actions-menu-trigger"
          variant="outline"
          size="icon-sm"
          aria-label="Portfolio actions"
        >
          <Ellipsis className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-44 flex-col gap-1 p-1">
        <PortfolioDialog
          editPortfolio
          size="sm"
          className="w-full justify-start"
          variant="ghost"
          onClose={() => setOpenPopover(false)}
        />
        <RemovePortfolioDialog
          className="w-full justify-start text-destructive hover:text-destructive"
          variant="ghost"
          onClose={() => setOpenPopover(false)}
        />
      </PopoverContent>
    </Popover>
  );
}
