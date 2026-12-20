import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DeltaBadge } from "@/components/shared/delta-badge";

const PREVIEW_ASSETS = [
  {
    name: "Bitcoin",
    ticker: "BTC",
    price: "$94,280.00",
    change: 3.12,
    holdings: "$62,450.00",
    amount: "0.6624 BTC",
    pl: "+$18,120.40",
  },
  {
    name: "Ethereum",
    ticker: "ETH",
    price: "$3,412.50",
    change: 1.85,
    holdings: "$41,200.00",
    amount: "12.073 ETH",
    pl: "+$6,940.15",
  },
  {
    name: "Solana",
    ticker: "SOL",
    price: "$198.40",
    change: -1.42,
    holdings: "$24,800.00",
    amount: "125.00 SOL",
    pl: "-$420.15",
  },
];

export default function ProductPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          hodlhub / portfolio
        </span>
        <span className="w-10" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr]">
        <aside className="hidden border-r border-border bg-sidebar p-3 md:flex md:flex-col md:gap-1">
          <p className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
            Portfolios
          </p>
          <div className="flex items-center justify-between rounded-md bg-sidebar-accent px-2.5 py-2 text-xs font-medium text-sidebar-accent-foreground">
            <span>Main Portfolio</span>
            <span className="tabular-nums">$128.4k</span>
          </div>
          <div className="flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-muted-foreground">
            <span>Cold Storage</span>
            <span className="tabular-nums">$64.2k</span>
          </div>
          <div className="flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-muted-foreground">
            <span>DeFi Yield</span>
            <span className="tabular-nums">$19.8k</span>
          </div>
        </aside>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Main Portfolio
              </p>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
                  $128,450.20
                </span>
                <DeltaBadge value={2.48} variant="pill">
                  +$3,108.40 (2.48%) 24h
                </DeltaBadge>
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-md bg-muted p-0.5 text-[11px] font-medium">
              <span className="rounded px-2 py-1 text-muted-foreground">
                5m
              </span>
              <span className="rounded px-2 py-1 text-muted-foreground">
                1h
              </span>
              <span className="rounded px-2 py-1 text-muted-foreground">
                6h
              </span>
              <span className="rounded bg-background px-2 py-1 text-foreground shadow-2xs">
                1d
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="py-3">
              <CardContent className="space-y-1 px-4">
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
              <CardContent className="space-y-1 px-4">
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
              <CardContent className="space-y-1 px-4">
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
              <span className="text-xs text-muted-foreground">3 holdings</span>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border text-xs">
                {PREVIEW_ASSETS.map((asset) => (
                  <div
                    key={asset.ticker}
                    className="grid grid-cols-4 items-center gap-2 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {asset.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {asset.ticker}
                      </p>
                    </div>
                    <div className="text-right font-medium tabular-nums">
                      {asset.price}
                    </div>
                    <div className="flex justify-end">
                      <DeltaBadge value={asset.change} className="text-xs">
                        {Math.abs(asset.change).toFixed(2)}%
                      </DeltaBadge>
                    </div>
                    <div className="text-right">
                      <p className="font-medium tabular-nums">
                        {asset.holdings}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {asset.amount}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
