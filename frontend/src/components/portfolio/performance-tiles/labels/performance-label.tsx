import { GlobalContext } from "@/pages/portfolio";
import { useContext } from "react";
import { DeltaBadge } from "@/components/shared/delta-badge";

interface PerformanceLabelProps {
  performance: number;
  className?: string;
  hidable?: boolean;
  variant?: "pill" | "text";
}

export default function PerformanceLabel({
  performance,
  className,
  hidable = true,
  variant = "text",
}: PerformanceLabelProps) {
  const { privacy } = useContext(GlobalContext);

  const formatted =
    !privacy && hidable ? "••••" : `${Math.abs(performance).toFixed(2)}%`;

  return (
    <DeltaBadge value={performance} variant={variant} className={className}>
      {formatted}
    </DeltaBadge>
  );
}
