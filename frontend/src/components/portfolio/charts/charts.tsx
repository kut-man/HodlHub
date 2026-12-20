import Chart from "./chart";
import type { Holding } from "../portfolio-dialog/portfolio-dialog-interfaces";

export default function Charts({ data }: { data: Holding[] }) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
      <Chart data={data} variant="area" className="lg:col-span-2" />
      <Chart data={data} variant="donut" className="max-lg:hidden" />
    </div>
  );
}
