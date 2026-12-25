import Chart from "./chart-card";
import type { Holding } from "@/features/portfolios/types";

export default function Charts({ data }: { data: Holding[] }) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
      <Chart data={data} variant="area" className="lg:col-span-2" />
      <Chart data={data} variant="donut" className="max-lg:hidden" />
    </div>
  );
}
