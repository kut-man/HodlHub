import type { ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type CoinSelectPopoverProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  trigger: ReactNode;
  list: ReactNode;
};

export function CoinSelectPopover({
  open,
  setOpen,
  trigger,
  list,
}: CoinSelectPopoverProps) {
  return (
    <Popover modal={true} open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="p-0">{list}</PopoverContent>
    </Popover>
  );
}
