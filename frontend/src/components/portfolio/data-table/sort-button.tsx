import { Button } from "@/components/ui/button";
import type { HeaderContext } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { AssetsInfo, DataTableFeatures } from "./data-table-interfaces";

export default function sortableHeaderHOF(label: string) {
  return ({ column }: HeaderContext<DataTableFeatures, AssetsInfo, unknown>) => {
    const sorted = column.getIsSorted();
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-auto gap-1 px-0 font-medium text-muted-foreground hover:bg-transparent hover:text-foreground"
        onClick={() => column.toggleSorting(sorted === "asc")}
      >
        {label}
        {sorted === "asc" ? (
          <ArrowUp className="size-3.5" />
        ) : sorted === "desc" ? (
          <ArrowDown className="size-3.5" />
        ) : (
          <ArrowUpDown className="size-3.5 opacity-50" />
        )}
      </Button>
    );
  };
}
