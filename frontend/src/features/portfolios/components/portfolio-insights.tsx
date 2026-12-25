import { useState } from "react";
import PortfolioHeader from "./portfolio-header";
import Charts from "./chart-grid";
import type { PortfolioFields } from "@/features/portfolios/types";
import Tile from "./performance-tile";
import { cryptoAssets } from "@/features/coins/utils/get-coin-icon";

interface PortfolioInsightsProps {
  changeVisibility: () => void;
  data: PortfolioFields;
}

export default function PortfolioInsights({
  changeVisibility,
  data,
}: PortfolioInsightsProps) {
  const [showCharts, setShowCharts] = useState(true);

  const { statistics } = data;
  const allTimeProfit = {
    description: "All-Time Profit",
    title: statistics.totalPlValue,
    performance: statistics.totalPlPercentValue,
  };

  const bestPerformer = {
    description: "Best Performer",
    avatarSrc:
      cryptoAssets[statistics.bestTicker]?.logo ??
      cryptoAssets[statistics.bestName]?.logo,
    title: statistics.bestTicker,
    performance: statistics.bestPlPercentValue,
    profitLoss: statistics.bestPlValue,
  };

  const worstPerformer = {
    description: "Worst Performer",
    avatarSrc:
      cryptoAssets[statistics.worstTicker]?.logo ??
      cryptoAssets[statistics.worstName]?.logo,
    title: statistics.worstTicker,
    performance: statistics.worstPlPercentValue,
    profitLoss: statistics.worstPlValue,
  };

  return (
    <>
      <PortfolioHeader
        changeVisibility={changeVisibility}
        showCharts={showCharts}
        setShowCharts={setShowCharts}
        {...data}
      />
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <Tile {...allTimeProfit} />
        <Tile {...bestPerformer} />
        <Tile {...worstPerformer} />
      </div>
      {showCharts ? <Charts data={data.holdings} /> : null}
    </>
  );
}
