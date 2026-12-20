import type { AvatarValues } from "../portfolio-dialog/avatar-assets";
import { cn } from "@/lib/utils";

type PortfolioIconProps = AvatarValues & {
  size?: "small" | "medium" | "large";
  className?: string;
};

const sizeClasses = {
  small: "size-6 text-xs",
  medium: "size-7 text-sm",
  large: "size-14 text-2xl",
};

export default function PortfolioIcon({
  color,
  avatar,
  size = "medium",
  className,
}: PortfolioIconProps) {
  return (
    <div
      style={{ backgroundColor: color }}
      className={cn(
        "flex aspect-square shrink-0 items-center justify-center rounded-full select-none",
        sizeClasses[size],
        className
      )}
    >
      <span>{avatar}</span>
    </div>
  );
}
