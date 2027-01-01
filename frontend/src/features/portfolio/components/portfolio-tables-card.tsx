import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import type { Portfolio } from "@/features/portfolio/types";
import { TransactionTable } from "@/features/transaction/components/transaction-table";
import { PortfolioHoldingsTable } from "./portfolio-holdings-table";

interface PortfolioTablesCardProps {
  portfolio: Portfolio;
}

export function PortfolioTablesCard({
  portfolio: { id, holdings },
}: PortfolioTablesCardProps) {
  const { isBalanceVisible } = usePortfolioContext();
  const [tab, setTab] = useState("assets");

  const heldCount = holdings.filter(({ quantity }) => quantity !== 0).length;

  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <Tabs value={tab} onValueChange={setTab} className="gap-0">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
          <TabsList activateOnFocus>
            <TabsTrigger value="assets">Assets</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
          </TabsList>
          {tab === "assets" ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {heldCount} {heldCount === 1 ? "holding" : "holdings"}
            </span>
          ) : null}
        </CardHeader>
        <CardContent className="p-0">
          <TabsContent value="assets">
            <PortfolioHoldingsTable holdings={holdings} />
          </TabsContent>
          <TabsContent value="transactions">
            <TransactionTable
              portfolioId={id}
              isBalanceVisible={isBalanceVisible}
              // Every holding, even a sold one, has at least one transaction.
              loadingRowCount={holdings.length}
            />
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}
