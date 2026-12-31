import { useState } from "react";
import {
  type ColumnDef,
  createSortedRowModel,
  flexRender,
  metaHelper,
  type RowData,
  rowSortingFeature,
  sortFns,
  type SortingState,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  columnMeta: metaHelper<{ isLeftAligned?: boolean }>(),
});

const NO_ROWS: never[] = [];

interface DataTableProps<Row extends RowData> {
  columns: ColumnDef<typeof features, Row>[];
  /** Leave it out while loading, to show placeholder rows. */
  data?: Row[];
  loadingRowCount?: number;
  /** Keeps an open dialog on its own row when the data changes. */
  getRowId: (row: Row) => string;
}

export function DataTable<Row extends RowData>({
  columns,
  data,
  loadingRowCount = 1,
  getRowId,
}: DataTableProps<Row>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useTable({
    features,
    data: data ?? NO_ROWS,
    columns,
    getRowId,
    onSortingChange: setSorting,
    state: { sorting },
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                className={
                  header.column.columnDef.meta?.isLeftAligned
                    ? "text-left first:pl-5"
                    : "text-right last:pr-5"
                }
              >
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext()
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {!data
          ? Array.from({ length: loadingRowCount }, (_, index) => (
              <TableRow key={index}>
                {table.getAllLeafColumns().map((column) => (
                  <TableCell
                    key={column.id}
                    className="h-16 first:pl-5 last:pr-5"
                  >
                    <Skeleton className="h-4" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          : null}
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getAllCells().map((cell) => (
              <TableCell key={cell.id} className="py-3.5 first:pl-5 last:pr-5">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
