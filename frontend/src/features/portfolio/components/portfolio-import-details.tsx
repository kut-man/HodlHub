import { format } from "date-fns";
import { CoinLabel } from "@/features/coin/components/coin-label";
import type { PortfolioImport } from "@/features/portfolio/types";
import { formatQuantity } from "@/utils/format-quantity";

interface PortfolioImportDetailsProps {
  preview: PortfolioImport;
}

export function PortfolioImportDetails({
  preview: {
    rowCount,
    transactionCount,
    firstDate,
    lastDate,
    timeZone,
    holdings,
    skippedRows,
  },
}: PortfolioImportDetailsProps) {
  const skipped = Object.entries(skippedRows);

  return (
    <div className="flex flex-col gap-4 text-sm">
      <p className="text-muted-foreground">
        <span className="font-medium text-foreground tabular-nums">
          {transactionCount} transactions
        </span>{" "}
        from {rowCount} rows, {format(firstDate, "PP")} to{" "}
        {format(lastDate, "PP")}. The times in the file are in {timeZone}.
      </p>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">What you will have</h3>
        <p className="text-xs text-muted-foreground">
          Compare it with your balance on Binance.
        </p>
        <ul className="flex flex-col gap-2 rounded-lg border border-border p-3">
          {holdings.map((holding) => (
            <li
              key={holding.ticker}
              className="flex items-center justify-between gap-3"
            >
              <CoinLabel coin={holding} />
              <span className="tabular-nums">
                {formatQuantity(holding.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {skipped.length > 0 ? (
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold">Left out</h3>
          <p className="text-xs text-muted-foreground">
            HodlHub doesn&apos;t know these coins or operations yet:{" "}
            {skipped.map(([name, count]) => `${name} (${count})`).join(", ")}.
          </p>
        </div>
      ) : null}
    </div>
  );
}
