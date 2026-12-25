import { Button } from "@/components/ui/button";
import type { HeaderContext } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { AssetsInfo, DataTableFeatures } from "./assets-table-features";

export default function sortableHeaderHOF(label: string) {
  return ({
    column,
  }: HeaderContext<DataTableFeatures, AssetsInfo, unknown>) => {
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
          <ArrowUp data-icon="inline-end" />
        ) : sorted === "desc" ? (
          <ArrowDown data-icon="inline-end" />
        ) : (
          <ArrowUpDown data-icon="inline-end" className="opacity-50" />
        )}
      </Button>
    );
  };
}
