import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { AvatarValues } from "../portfolio-dialog/avatar-assets";
import { cn } from "cn";

type PortfolioIconProps = AvatarValues & {
  size?: "small" | "medium" | "large";
  className?: string;
};

const sizeClasses = {
  small: "size-6 text-xs",
  medium: "size-7 text-sm",
  large: "size-12 text-xl",
};

export default function PortfolioIcon({
  color,
  avatar,
  size = "medium",
  className,
}: PortfolioIconProps) {
  return (
    <Avatar
      className={cn("shrink-0 select-none", sizeClasses[size], className)}
    >
      <AvatarFallback style={{ backgroundColor: color }}>
        {avatar}
      </AvatarFallback>
    </Avatar>
  );
}
