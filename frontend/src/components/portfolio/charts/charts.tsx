import Chart from "./chart";
import type { Holding } from "../portfolio-dialog/portfolio-dialog-interfaces";

export default function Charts({ data }: { data: Holding[] }) {
  return (
    <div className="flex w-full items-center justify-between gap-6">
      <Chart data={data} variant="area" />
      <Chart data={data} className="max-md:hidden" variant="donut" />
    </div>
  );
}
