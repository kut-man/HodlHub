import { cn } from "cn";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { PortfolioIcon } from "@/features/portfolios/types";

const SIZE_CLASS_NAMES = {
  small: "size-6 text-xs",
  large: "size-12 text-xl",
};

interface PortfolioAvatarProps {
  icon: PortfolioIcon;
  size: keyof typeof SIZE_CLASS_NAMES;
}

export function PortfolioAvatar({ icon, size }: PortfolioAvatarProps) {
  return (
    <Avatar className={cn("shrink-0 select-none", SIZE_CLASS_NAMES[size])}>
      <AvatarFallback style={{ backgroundColor: icon.color }}>
        {icon.avatar}
      </AvatarFallback>
    </Avatar>
  );
}
