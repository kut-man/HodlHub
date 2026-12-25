import { useState, useMemo } from "react";
import { columns } from "./assets-table-columns";
import { type SortingState, flexRender, useTable } from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Holding } from "@/features/portfolios/types";
import { dataTableFeatures } from "./assets-table-features";
import { mapHoldingsToAssetsInfo } from "@/features/portfolios/utils/map-holdings-to-assets-info";

export function DataTable({ data }: { data: Holding[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const tableData = useMemo(() => mapHoldingsToAssetsInfo(data), [data]);

  const table = useTable({
    features: dataTableFeatures,
    data: tableData,
    columns,
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  });

  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
        <CardTitle className="text-sm font-semibold">Assets</CardTitle>
        <span className="text-xs text-muted-foreground tabular-nums">
          {tableData.length} {tableData.length === 1 ? "holding" : "holdings"}
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    className={
                      header.column.columnDef.meta?.left
                        ? "pl-5 text-left"
                        : "text-right last:pr-5"
                    }
                    key={header.id}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="py-3.5 first:pl-5 last:pr-5"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  No holdings found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
