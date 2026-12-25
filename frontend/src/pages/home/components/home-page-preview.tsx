import { DeltaBadge } from "@/components/shared/delta-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const PREVIEW_ASSETS = [
  {
    name: "Bitcoin",
    ticker: "BTC",
    price: "$94,280.00",
    change: 3.12,
    holdings: "$62,450.00",
    amount: "0.6624 BTC",
  },
  {
    name: "Ethereum",
    ticker: "ETH",
    price: "$3,412.50",
    change: 1.85,
    holdings: "$41,200.00",
    amount: "12.073 ETH",
  },
  {
    name: "Solana",
    ticker: "SOL",
    price: "$198.40",
    change: -1.42,
    holdings: "$24,800.00",
    amount: "125.00 SOL",
  },
];

const PREVIEW_PORTFOLIOS = [
  { name: "Main Portfolio", value: "$128.4k", active: true },
  { name: "Cold Storage", value: "$64.2k", active: false },
  { name: "DeFi Yield", value: "$19.8k", active: false },
];

export function HomePagePreview() {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-sm">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          hodlhub / portfolio
        </span>
        <span className="w-10" aria-hidden="true" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr]">
        <aside className="hidden border-r border-border bg-sidebar p-3 md:flex md:flex-col md:gap-1">
          <p className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
            Portfolios
          </p>
          {PREVIEW_PORTFOLIOS.map((item) => (
            <div
              key={item.name}
              className={
                item.active
                  ? "flex items-center justify-between rounded-md bg-sidebar-accent px-2.5 py-2 text-xs font-medium text-sidebar-accent-foreground"
                  : "flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-muted-foreground"
              }
            >
              <span>{item.name}</span>
              <span className="tabular-nums">{item.value}</span>
            </div>
          ))}
        </aside>

        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium text-muted-foreground">
                Main Portfolio
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-3xl">
                  $128,450.20
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  <DeltaBadge value={2.48} variant="pill">
                    +$3,108.40 · 2.48%
                  </DeltaBadge>
                  <span className="text-muted-foreground">24h</span>
                </div>
              </div>
            </div>
            <ToggleGroup
              variant="outline"
              size="sm"
              spacing={0}
              value={["1d"]}
              aria-label="Preview time interval"
            >
              <ToggleGroupItem className="text-xs" value="5m" disabled>
                5m
              </ToggleGroupItem>
              <ToggleGroupItem className="text-xs" value="1h" disabled>
                1h
              </ToggleGroupItem>
              <ToggleGroupItem className="text-xs" value="6h" disabled>
                6h
              </ToggleGroupItem>
              <ToggleGroupItem className="text-xs" value="1d">
                1d
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="py-3">
              <CardContent className="flex flex-col gap-1 px-4">
                <p className="text-xs text-muted-foreground">All-Time Profit</p>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold tabular-nums">
                    +$24,640.40
                  </span>
                  <DeltaBadge value={23.7} className="text-xs">
                    23.7%
                  </DeltaBadge>
                </div>
              </CardContent>
            </Card>
            <Card className="py-3">
              <CardContent className="flex flex-col gap-1 px-4">
                <p className="text-xs text-muted-foreground">Best Performer</p>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">BTC</span>
                  <DeltaBadge value={40.9} className="text-xs">
                    40.9%
                  </DeltaBadge>
                </div>
              </CardContent>
            </Card>
            <Card className="py-3">
              <CardContent className="flex flex-col gap-1 px-4">
                <p className="text-xs text-muted-foreground">Worst Performer</p>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">SOL</span>
                  <DeltaBadge value={-1.67} className="text-xs">
                    1.67%
                  </DeltaBadge>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3">
              <CardTitle className="text-xs font-semibold">Assets</CardTitle>
              <span className="text-xs text-muted-foreground tabular-nums">
                3 holdings
              </span>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="text-xs">
                <TableBody>
                  {PREVIEW_ASSETS.map((asset) => (
                    <TableRow key={asset.ticker}>
                      <TableCell className="pl-4">
                        <p className="font-medium text-foreground">
                          {asset.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {asset.ticker}
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {asset.price}
                      </TableCell>
                      <TableCell className="text-right">
                        <DeltaBadge value={asset.change} className="text-xs">
                          {Math.abs(asset.change).toFixed(2)}%
                        </DeltaBadge>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <p className="font-medium tabular-nums">
                          {asset.holdings}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {asset.amount}
                        </p>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </Card>
  );
}
