import { Button } from "@/components/ui/button";
import type { HeaderContext } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { AssetsInfo, DataTableFeatures } from "./data-table-interfaces";

export default function sortableHeaderHOF(label: string) {
  return ({ column }: HeaderContext<DataTableFeatures, AssetsInfo, unknown>) => {
    const sorted = column.getIsSorted();
    return (
      <Button
        variant="ghost"
        size="xs"
        className="-mx-2 gap-1 font-medium text-muted-foreground hover:text-foreground"
        onClick={() => column.toggleSorting(sorted === "asc")}
      >
        {label}
        {sorted === "asc" ? (
          <ArrowUp className="size-3.5" />
        ) : sorted === "desc" ? (
          <ArrowDown className="size-3.5" />
        ) : (
          <ArrowUpDown className="size-3 opacity-50" />
        )}
      </Button>
    );
  };
}
