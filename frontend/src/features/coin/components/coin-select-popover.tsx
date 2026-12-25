import type { ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface CoinSelectPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  list: ReactNode;
}

export function CoinSelectPopover({
  open,
  onOpenChange,
  trigger,
  list,
}: CoinSelectPopoverProps) {
  return (
    <Popover modal open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="p-0">{list}</PopoverContent>
    </Popover>
  );
}
